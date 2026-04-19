import { NextResponse } from "next/server";
import { updateConsultationSchema } from "@/lib/validators/consultation";
import {
  getConsultationById,
  updateConsultation,
} from "@/services/consultation.service";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    const existing = await getConsultationById(id);

    if (!existing) {
      return NextResponse.json(
        { success: false, message: "Không tìm thấy yêu cầu tư vấn" },
        { status: 404 },
      );
    }

    const json = await request.json();
    const payload = updateConsultationSchema.parse(json);
    const updated = await updateConsultation(id, payload);

    return NextResponse.json({
      success: true,
      data: updated,
    });
  } catch (error) {
    if (error instanceof Error) {
      return NextResponse.json(
        { success: false, message: error.message },
        { status: 400 },
      );
    }

    return NextResponse.json(
      { success: false, message: "Không thể cập nhật" },
      { status: 500 },
    );
  }
}
