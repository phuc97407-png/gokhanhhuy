import { prisma } from "@/lib/prisma";
import type {
  CreateConsultationInput,
  UpdateConsultationInput,
} from "@/lib/validators/consultation";
import type { ConsultationStatus } from "@prisma/client";

function generateConsultationCode(): string {
  const now = new Date();
  const datePart = [
    String(now.getFullYear()).slice(2),
    String(now.getMonth() + 1).padStart(2, "0"),
    String(now.getDate()).padStart(2, "0"),
  ].join("");
  const randomPart = String(Math.floor(Math.random() * 10000)).padStart(4, "0");
  return `TV-${datePart}-${randomPart}`;
}

export async function createConsultation(data: CreateConsultationInput) {
  let code = generateConsultationCode();

  // Ensure unique code
  let attempts = 0;
  while (attempts < 5) {
    const existing = await prisma.consultation.findUnique({ where: { code } });
    if (!existing) break;
    code = generateConsultationCode();
    attempts++;
  }

  return prisma.consultation.create({
    data: {
      code,
      customerName: data.customerName,
      customerPhone: data.customerPhone,
      customerEmail: data.customerEmail || null,
      address: data.address || null,
      type: data.type,
      budget: data.budget || null,
      area: data.area || null,
      style: data.style || null,
      message: data.message,
      preferredDate: data.preferredDate || null,
    },
  });
}

export async function getConsultations(statusFilter?: ConsultationStatus) {
  return prisma.consultation.findMany({
    where: statusFilter ? { status: statusFilter } : undefined,
    orderBy: { createdAt: "desc" },
  });
}

export async function getConsultationById(id: string) {
  return prisma.consultation.findUnique({ where: { id } });
}

export async function updateConsultation(
  id: string,
  data: UpdateConsultationInput,
) {
  return prisma.consultation.update({
    where: { id },
    data: {
      ...(data.status ? { status: data.status } : {}),
      ...(data.adminNote !== undefined ? { adminNote: data.adminNote } : {}),
    },
  });
}

export async function getNewConsultationCount() {
  return prisma.consultation.count({ where: { status: "NEW" } });
}
