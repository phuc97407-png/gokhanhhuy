import { NextResponse } from "next/server";
import { z } from "zod";
import {
  createCategory,
  listCategories,
  listCategoryTree,
} from "@/services/category.service";

const createCategorySchema = z.object({
  name: z.string().min(2),
  slug: z.string().min(2),
  description: z.string().optional(),
  axis: z.enum(["SPACE", "PRODUCT_TYPE"]).default("PRODUCT_TYPE"),
  parentId: z
    .string()
    .trim()
    .min(1)
    .optional()
    .or(z.literal(""))
    .transform((value) => value || undefined),
  sortOrder: z.coerce.number().int().min(0).default(0),
});

const listCategoryQuerySchema = z.object({
  axis: z.enum(["SPACE", "PRODUCT_TYPE"]).optional(),
  parentId: z
    .string()
    .trim()
    .min(1)
    .optional()
    .or(z.literal(""))
    .transform((value) => value || undefined),
  tree: z.coerce.boolean().default(false),
});

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const query = listCategoryQuerySchema.parse({
      axis: searchParams.get("axis") ?? undefined,
      parentId: searchParams.get("parentId") ?? undefined,
      tree: searchParams.get("tree") ?? undefined,
    });

    if (query.tree) {
      const data = await listCategoryTree(query.axis);
      return NextResponse.json({ success: true, data });
    }

    const data = await listCategories({
      axis: query.axis,
      parentId: query.parentId,
    });

    return NextResponse.json({ success: true, data });
  } catch (error) {
    if (error instanceof Error) {
      return NextResponse.json(
        { success: false, message: error.message },
        { status: 400 },
      );
    }

    return NextResponse.json(
      { success: false, message: "Không thể tải danh mục" },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  try {
    const json = await request.json();
    const payload = createCategorySchema.parse(json);
    const data = await createCategory(payload);

    return NextResponse.json({ success: true, data }, { status: 201 });
  } catch (error) {
    if (error instanceof Error) {
      return NextResponse.json(
        { success: false, message: error.message },
        { status: 400 },
      );
    }

    return NextResponse.json(
      { success: false, message: "Không thể tạo danh mục" },
      { status: 500 },
    );
  }
}
