"use client";

import { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  Flame,
  PackagePlus,
  ShoppingCart,
  Wallet,
} from "lucide-react";

interface HotCategorySalesItem {
  key: "tu-hot" | "ban-ghe" | "binh-go";
  label: string;
  soldQuantity: number;
  orderCount: number;
}

interface RevenueResponse {
  success: boolean;
  data?: {
    totalRevenue: number;
    paidOrders: number;
    hotCategorySales: HotCategorySalesItem[];
  };
}

interface OrderRow {
  id: string;
  orderStatus: string;
  paymentStatus: string;
}

interface OrdersResponse {
  success: boolean;
  data?: OrderRow[];
}

interface VariantRow {
  id: string;
  stock: number;
}

interface VariantsResponse {
  success: boolean;
  data?: VariantRow[];
}

export function AdminDashboardInsights() {
  const [loading, setLoading] = useState(true);
  const [revenueMonth, setRevenueMonth] = useState(0);
  const [newOrders, setNewOrders] = useState(0);
  const [pendingPayments, setPendingPayments] = useState(0);
  const [lowStockCount, setLowStockCount] = useState(0);
  const [hotCategorySales, setHotCategorySales] = useState<
    HotCategorySalesItem[]
  >([]);

  useEffect(() => {
    async function loadOverview() {
      setLoading(true);

      try {
        const [revenueRes, ordersRes, variantsRes] = await Promise.all([
          fetch("/api/admin/analytics/revenue?days=30", { cache: "no-store" }),
          fetch("/api/admin/orders?limit=100", { cache: "no-store" }),
          fetch("/api/admin/variants?all=true&pageSize=200", {
            cache: "no-store",
          }),
        ]);

        const revenueJson: RevenueResponse = await revenueRes.json();
        const ordersJson: OrdersResponse = await ordersRes.json();
        const variantsJson: VariantsResponse = await variantsRes.json();

        setRevenueMonth(revenueJson.data?.totalRevenue ?? 0);
        setHotCategorySales(revenueJson.data?.hotCategorySales ?? []);

        const orders = Array.isArray(ordersJson.data) ? ordersJson.data : [];
        const variants = Array.isArray(variantsJson.data)
          ? variantsJson.data
          : [];

        setNewOrders(
          orders.filter((order) =>
            ["NEW", "AWAITING_PAYMENT"].includes(order.orderStatus),
          ).length,
        );
        setPendingPayments(
          orders.filter((order) => order.paymentStatus === "PENDING").length,
        );
        setLowStockCount(
          variants.filter((variant) => variant.stock <= 5).length,
        );
      } finally {
        setLoading(false);
      }
    }

    loadOverview();
  }, []);

  const cards = useMemo(
    () => [
      {
        title: "Doanh thu 30 ngày",
        value: `${revenueMonth.toLocaleString("vi-VN")} VND`,
        icon: Wallet,
        tone: "bg-[#fff8ef]",
      },
      {
        title: "Đơn mới cần xử lý",
        value: String(newOrders),
        icon: ShoppingCart,
        tone: "bg-[#f7f4ec]",
      },
      {
        title: "Chờ thanh toán",
        value: String(pendingPayments),
        icon: PackagePlus,
        tone: "bg-[#fff4e8]",
      },
      {
        title: "Sản phẩm sắp hết",
        value: String(lowStockCount),
        icon: AlertTriangle,
        tone: "bg-[#fff1ed]",
      },
    ],
    [lowStockCount, newOrders, pendingPayments, revenueMonth],
  );

  const hotCategoryCards = useMemo(() => {
    if (hotCategorySales.length > 0) {
      return hotCategorySales;
    }

    return [
      {
        key: "tu-hot" as const,
        label: "Tủ hot bán chạy",
        soldQuantity: 0,
        orderCount: 0,
      },
      {
        key: "ban-ghe" as const,
        label: "Bàn ghế bán chạy",
        soldQuantity: 0,
        orderCount: 0,
      },
      {
        key: "binh-go" as const,
        label: "Bình gỗ bán chạy",
        soldQuantity: 0,
        orderCount: 0,
      },
    ];
  }, [hotCategorySales]);

  if (loading) {
    return (
      <div className="rounded-2xl border border-primary/15 bg-white p-4 text-sm text-muted-foreground">
        Đang tải tổng quan dashboard...
      </div>
    );
  }

  return (
    <section className="space-y-4">
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => {
          const Icon = card.icon;

          return (
            <article
              key={card.title}
              className={`rounded-2xl border border-primary/15 p-4 shadow-sm ${card.tone}`}
            >
              <div className="mb-3 inline-flex rounded-full border border-primary/20 bg-white/80 p-2">
                <Icon className="size-4 text-primary" />
              </div>
              <p className="text-sm text-muted-foreground">{card.title}</p>
              <p className="mt-1 text-2xl font-semibold">{card.value}</p>
            </article>
          );
        })}
      </div>

      <div className="space-y-2 rounded-2xl border border-primary/15 bg-white p-4 shadow-sm">
        <div className="flex items-center gap-2">
          <Flame className="size-4 text-primary" />
          <p className="text-sm font-semibold">
            Nhóm sản phẩm bán chạy 30 ngày
          </p>
        </div>

        <div className="grid gap-3 md:grid-cols-3">
          {hotCategoryCards.map((category) => (
            <article
              key={category.key}
              className="rounded-xl border border-primary/15 bg-[#fff8ef] p-3"
            >
              <p className="text-sm font-medium">{category.label}</p>
              <p className="mt-1 text-2xl font-semibold">
                {category.soldQuantity}
              </p>
              <p className="text-xs text-muted-foreground">
                Số lượng đã bán • {category.orderCount} đơn
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
