import { Prisma, type OrderStatus, type PaymentStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { generateOrderCode } from "@/lib/order-code";
import type { CheckoutSchema } from "@/lib/validators/order";
import { listVariantsByIds } from "@/services/product.service";

export interface HotCategorySalesItem {
  key: "tu-hot" | "ban-ghe" | "binh-go";
  label: string;
  soldQuantity: number;
  orderCount: number;
}

const HOT_CATEGORY_CONFIGS: Array<{
  key: HotCategorySalesItem["key"];
  label: string;
  keywords: string[];
}> = [
  {
    key: "tu-hot",
    label: "Tủ hot bán chạy",
    keywords: ["tu"],
  },
  {
    key: "ban-ghe",
    label: "Bàn ghế bán chạy",
    keywords: ["ban", "ghe"],
  },
  {
    key: "binh-go",
    label: "Bình gỗ bán chạy",
    keywords: ["binh"],
  },
];

function normalizeText(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

function matchHotCategoryKey(categoryName: string, categorySlug: string) {
  const normalizedName = normalizeText(categoryName);
  const normalizedSlug = normalizeText(categorySlug);

  const matched = HOT_CATEGORY_CONFIGS.find((config) =>
    config.keywords.some(
      (keyword) =>
        normalizedName.includes(keyword) || normalizedSlug.includes(keyword),
    ),
  );

  return matched?.key ?? null;
}

function statusForNewOrder(paymentMethod: CheckoutSchema["paymentMethod"]): {
  paymentStatus: PaymentStatus;
  orderStatus: OrderStatus;
} {
  if (paymentMethod === "BANK_TRANSFER") {
    return { paymentStatus: "PENDING", orderStatus: "AWAITING_PAYMENT" };
  }

  return { paymentStatus: "PENDING", orderStatus: "NEW" };
}

const ORDER_TRANSITION_MAP: Record<OrderStatus, OrderStatus[]> = {
  NEW: ["AWAITING_PAYMENT", "PROCESSING"],
  AWAITING_PAYMENT: ["PAID"],
  PAID: ["PROCESSING"],
  PROCESSING: ["SHIPPING"],
  SHIPPING: ["DELIVERED"],
  DELIVERED: [],
};

export async function createOrder(payload: CheckoutSchema) {
  const variantIds = payload.items.map((item) => item.variantId);
  const variants = await listVariantsByIds(variantIds);

  if (variants.length !== variantIds.length) {
    throw new Error("Một hoặc nhiều biến thể không tồn tại");
  }

  const variantMap = new Map(variants.map((variant) => [variant.id, variant]));

  const items = payload.items.map((item) => {
    const variant = variantMap.get(item.variantId);

    if (!variant) {
      throw new Error("Không tìm thấy biến thể");
    }

    if (item.quantity > variant.stock) {
      throw new Error(`Tồn kho không đủ cho SKU ${variant.sku}`);
    }

    return {
      variantId: item.variantId,
      quantity: item.quantity,
      unitPrice: variant.price,
      productName: variant.product.name,
      variantLabel: `${variant.material} - ${variant.color}`,
      lineTotal: Number(variant.price) * item.quantity,
    };
  });

  const total = items.reduce((sum, item) => sum + item.lineTotal, 0);
  const statuses = statusForNewOrder(payload.paymentMethod);

  return prisma.$transaction(async (tx) => {
    const order = await tx.order.create({
      data: {
        orderCode: generateOrderCode(),
        customerName: payload.customerName,
        customerPhone: payload.customerPhone,
        customerAddress: payload.customerAddress,
        note: payload.note,
        paymentMethod: payload.paymentMethod,
        paymentStatus: statuses.paymentStatus,
        orderStatus: statuses.orderStatus,
        totalAmount: new Prisma.Decimal(total),
        items: {
          create: items.map((item) => ({
            variantId: item.variantId,
            quantity: item.quantity,
            unitPrice: item.unitPrice,
            productName: item.productName,
            variantLabel: item.variantLabel,
          })),
        },
      },
      include: {
        items: true,
      },
    });

    for (const item of items) {
      await tx.productVariant.update({
        where: { id: item.variantId },
        data: {
          stock: {
            decrement: item.quantity,
          },
        },
      });

      await tx.inventoryLog.create({
        data: {
          variantId: item.variantId,
          quantity: item.quantity,
          type: "EXPORT",
          note: `Xuất kho cho đơn ${order.orderCode}`,
        },
      });
    }

    return order;
  });
}

export async function markOrderAsPaid(orderId: string) {
  const order = await prisma.order.findUnique({ where: { id: orderId } });

  if (!order) {
    throw new Error("Không tìm thấy đơn hàng");
  }

  if (order.paymentStatus === "CANCELLED") {
    throw new Error("Đơn hàng đã hủy, không thể xác nhận thanh toán");
  }

  if (order.paymentStatus === "PAID") {
    return order;
  }

  return prisma.order.update({
    where: { id: orderId },
    data: {
      paymentStatus: "PAID",
      orderStatus:
        order.orderStatus === "AWAITING_PAYMENT" || order.orderStatus === "NEW"
          ? "PAID"
          : order.orderStatus,
      paidAt: new Date(),
    },
  });
}

export async function updateOrderStatus(
  orderId: string,
  nextStatus: OrderStatus,
) {
  const order = await prisma.order.findUnique({ where: { id: orderId } });

  if (!order) {
    throw new Error("Không tìm thấy đơn hàng");
  }

  if (order.orderStatus === nextStatus) {
    return order;
  }

  const canTransition =
    ORDER_TRANSITION_MAP[order.orderStatus].includes(nextStatus);

  if (!canTransition) {
    throw new Error(
      `Không thể chuyển từ ${order.orderStatus} sang ${nextStatus}`,
    );
  }

  return prisma.order.update({
    where: { id: orderId },
    data: {
      orderStatus: nextStatus,
    },
  });
}

export async function getRecentOrders(limit = 20) {
  const orders = await prisma.order.findMany({
    include: {
      items: true,
    },
    orderBy: { createdAt: "desc" },
    take: limit,
  });

  return orders.map((order) => ({
    id: order.id,
    orderCode: order.orderCode,
    totalAmount: Number(order.totalAmount),
    paymentMethod: order.paymentMethod,
    paymentStatus: order.paymentStatus,
    orderStatus: order.orderStatus,
    createdAt: order.createdAt.toISOString(),
  }));
}

export async function getRevenueSeries(days = 30) {
  const from = new Date();
  from.setDate(from.getDate() - days + 1);
  from.setHours(0, 0, 0, 0);

  const paidOrders = await prisma.order.findMany({
    where: {
      paymentStatus: "PAID",
      createdAt: { gte: from },
    },
    select: {
      createdAt: true,
      totalAmount: true,
    },
  });

  const summaryByDay = new Map<
    string,
    { totalRevenue: number; orderCount: number }
  >();

  for (const order of paidOrders) {
    const day = order.createdAt.toISOString().slice(0, 10);
    const current = summaryByDay.get(day) ?? { totalRevenue: 0, orderCount: 0 };

    current.totalRevenue += Number(order.totalAmount);
    current.orderCount += 1;

    summaryByDay.set(day, current);
  }

  const points = Array.from(summaryByDay.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, value]) => ({
      date,
      totalRevenue: Number(value.totalRevenue.toFixed(2)),
      orderCount: value.orderCount,
    }));

  const totalRevenue = points.reduce((sum, item) => sum + item.totalRevenue, 0);

  return {
    points,
    totalRevenue: Number(totalRevenue.toFixed(2)),
    paidOrders: paidOrders.length,
  };
}

export async function getHotCategorySales(days = 30) {
  const from = new Date();
  from.setDate(from.getDate() - days + 1);
  from.setHours(0, 0, 0, 0);

  const orderItems = await prisma.orderItem.findMany({
    where: {
      order: {
        createdAt: {
          gte: from,
        },
        paymentStatus: {
          not: "CANCELLED",
        },
      },
    },
    select: {
      orderId: true,
      quantity: true,
      variant: {
        select: {
          product: {
            select: {
              category: {
                select: {
                  name: true,
                  slug: true,
                },
              },
            },
          },
        },
      },
    },
  });

  const statsMap = new Map<
    HotCategorySalesItem["key"],
    {
      label: string;
      soldQuantity: number;
      orderIds: Set<string>;
    }
  >();

  for (const config of HOT_CATEGORY_CONFIGS) {
    statsMap.set(config.key, {
      label: config.label,
      soldQuantity: 0,
      orderIds: new Set<string>(),
    });
  }

  for (const item of orderItems) {
    const category = item.variant.product.category;
    const key = matchHotCategoryKey(category.name, category.slug);

    if (!key) {
      continue;
    }

    const draft = statsMap.get(key);
    if (!draft) {
      continue;
    }

    draft.soldQuantity += item.quantity;
    draft.orderIds.add(item.orderId);
  }

  return HOT_CATEGORY_CONFIGS.map((config) => {
    const draft = statsMap.get(config.key);
    return {
      key: config.key,
      label: config.label,
      soldQuantity: draft?.soldQuantity ?? 0,
      orderCount: draft?.orderIds.size ?? 0,
    } satisfies HotCategorySalesItem;
  });
}
