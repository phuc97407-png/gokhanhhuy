import { NextResponse } from "next/server";
import { revenueQuerySchema } from "@/lib/validators/order";
import {
  getHotCategorySales,
  getRevenueSeries,
} from "@/services/order.service";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const parsed = revenueQuerySchema.parse({
      days: searchParams.get("days") ?? "30",
    });

    const [revenue, hotCategorySales] = await Promise.all([
      getRevenueSeries(parsed.days),
      getHotCategorySales(parsed.days),
    ]);

    return NextResponse.json({
      success: true,
      data: {
        ...revenue,
        hotCategorySales,
      },
    });
  } catch {
    return NextResponse.json(
      { success: false, message: "Không thể thống kê doanh thu" },
      { status: 500 },
    );
  }
}
