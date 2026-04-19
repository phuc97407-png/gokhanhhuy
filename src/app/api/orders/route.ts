import { NextResponse } from "next/server";
import { checkoutSchema } from "@/lib/validators/order";
import { createOrder } from "@/services/order.service";

export async function POST(request: Request) {
  try {
    const json = await request.json();
    const payload = checkoutSchema.parse(json);
    const order = await createOrder(payload);

    return NextResponse.json({
      success: true,
      data: {
        id: order.id,
        orderCode: order.orderCode,
        paymentMethod: order.paymentMethod,
        totalAmount: Number(order.totalAmount),
        paymentStatus: order.paymentStatus,
        orderStatus: order.orderStatus,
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
      { success: false, message: "Không thể tạo đơn hàng" },
      { status: 500 },
    );
  }
}
