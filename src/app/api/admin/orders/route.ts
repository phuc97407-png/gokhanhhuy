import { NextResponse } from "next/server";
import { z } from "zod";
import { getRecentOrders } from "@/services/order.service";

const querySchema = z.object({
  limit: z.coerce.number().min(1).max(100).default(20),
});

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const { limit } = querySchema.parse({
      limit: searchParams.get("limit") ?? "20",
    });

    const data = await getRecentOrders(limit);

    return NextResponse.json({ success: true, data });
  } catch {
    return NextResponse.json(
      { success: false, message: "Không thể tải đơn hàng" },
      { status: 500 },
    );
  }
}
