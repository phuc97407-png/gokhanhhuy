import { NextResponse } from "next/server";
import { updateOrderStatusSchema } from "@/lib/validators/order";
import { updateOrderStatus } from "@/services/order.service";

interface Params {
  params: Promise<{ orderId: string }>;
}

export async function PATCH(request: Request, { params }: Params) {
  try {
    const { orderId } = await params;
    const json = await request.json();
    const payload = updateOrderStatusSchema.parse(json);
    const order = await updateOrderStatus(orderId, payload.orderStatus);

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
      { success: false, message: "Không thể cập nhật trạng thái đơn" },
      { status: 500 },
    );
  }
}
