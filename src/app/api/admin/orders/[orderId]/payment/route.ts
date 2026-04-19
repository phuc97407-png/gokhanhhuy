import { NextResponse } from "next/server";
import { markOrderAsPaid } from "@/services/order.service";

interface Params {
  params: Promise<{ orderId: string }>;
}

export async function PATCH(_: Request, { params }: Params) {
  try {
    const { orderId } = await params;
    const order = await markOrderAsPaid(orderId);

    return NextResponse.json({
      success: true,
      data: {
        id: order.id,
        orderCode: order.orderCode,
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
      { success: false, message: "Không thể cập nhật thanh toán" },
      { status: 500 },
    );
  }
}
