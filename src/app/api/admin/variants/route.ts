import { NextResponse } from "next/server";
import {
  createVariantSchema,
  listVariantQuerySchema,
} from "@/lib/validators/variant";
import {
  createVariant,
  listVariantsForAdminWithQuery,
} from "@/services/product.service";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const parsed = listVariantQuerySchema.parse({
      page: searchParams.get("page") ?? "1",
      pageSize: searchParams.get("pageSize") ?? "20",
      q: searchParams.get("q") ?? undefined,
      productId: searchParams.get("productId") ?? undefined,
      all: searchParams.get("all") ?? undefined,
    });

    const result = await listVariantsForAdminWithQuery(parsed);
    return NextResponse.json({
      success: true,
      data: result.items,
      meta: result.meta,
    });
  } catch {
    return NextResponse.json(
      { success: false, message: "Không thể tải danh sách biến thể" },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  try {
    const json = await request.json();
    const payload = createVariantSchema.parse(json);
    const data = await createVariant(payload);

    return NextResponse.json({ success: true, data }, { status: 201 });
  } catch (error) {
    if (error instanceof Error) {
      return NextResponse.json(
        { success: false, message: error.message },
        { status: 400 },
      );
    }

    return NextResponse.json(
      { success: false, message: "Không thể tạo biến thể" },
      { status: 500 },
    );
  }
}
