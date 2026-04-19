import { NextResponse } from "next/server";
import { createConsultationSchema } from "@/lib/validators/consultation";
import {
  createConsultation,
  getConsultations,
} from "@/services/consultation.service";
import type { ConsultationStatus } from "@prisma/client";

export async function POST(request: Request) {
  try {
    const json = await request.json();
    const payload = createConsultationSchema.parse(json);
    const consultation = await createConsultation(payload);

    return NextResponse.json({
      success: true,
      data: {
        id: consultation.id,
        code: consultation.code,
      },
    });
  } catch (error) {
    if (error instanceof Error) {
      return NextResponse.json(
        { success: false, message: error.message },
        { status: 400 },
      );
    }

    return NextResponse.json(
      { success: false, message: "Không thể tạo yêu cầu tư vấn" },
      { status: 500 },
    );
  }
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status") as ConsultationStatus | null;

    const consultations = await getConsultations(status ?? undefined);

    return NextResponse.json({
      success: true,
      data: consultations,
    });
  } catch {
    return NextResponse.json(
      { success: false, message: "Không thể lấy danh sách tư vấn" },
      { status: 500 },
    );
  }
}
