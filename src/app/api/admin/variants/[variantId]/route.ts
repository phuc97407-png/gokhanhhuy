import { NextResponse } from "next/server";
import { updateVariantSchema } from "@/lib/validators/variant";
import { deleteVariant, updateVariant } from "@/services/product.service";

interface Params {
  params: Promise<{ variantId: string }>;
}

export async function PATCH(request: Request, { params }: Params) {
  try {
    const { variantId } = await params;
    const json = await request.json();
    const payload = updateVariantSchema.parse(json);
    const data = await updateVariant(variantId, payload);

    return NextResponse.json({ success: true, data });
  } catch (error) {
    if (error instanceof Error) {
      return NextResponse.json(
        { success: false, message: error.message },
        { status: 400 },
      );
    }

    return NextResponse.json(
      { success: false, message: "Không thể cập nhật biến thể" },
      { status: 500 },
    );
  }
}

export async function DELETE(_: Request, { params }: Params) {
  try {
    const { variantId } = await params;
    await deleteVariant(variantId);

    return NextResponse.json({ success: true });
  } catch (error) {
    if (error instanceof Error) {
      return NextResponse.json(
        { success: false, message: error.message },
        { status: 400 },
      );
    }

    return NextResponse.json(
      { success: false, message: "Không thể xóa biến thể" },
      { status: 500 },
    );
  }
}
