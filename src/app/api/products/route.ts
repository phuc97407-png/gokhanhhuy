import { NextResponse } from "next/server";
import { createProductSchema } from "@/lib/validators/product";
import { createProduct, listProducts } from "@/services/product.service";

export async function GET() {
  try {
    const data = await listProducts();
    return NextResponse.json({ success: true, data });
  } catch {
    return NextResponse.json(
      { success: false, message: "Không thể tải danh sách sản phẩm" },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  try {
    const json = await request.json();
    const payload = createProductSchema.parse(json);
    const data = await createProduct(payload);

    return NextResponse.json({ success: true, data }, { status: 201 });
  } catch (error) {
    if (error instanceof Error) {
      return NextResponse.json(
        { success: false, message: error.message },
        { status: 400 },
      );
    }

    return NextResponse.json(
      { success: false, message: "Không thể tạo sản phẩm" },
      { status: 500 },
    );
  }
}
