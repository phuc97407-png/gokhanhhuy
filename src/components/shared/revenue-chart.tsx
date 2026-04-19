"use client";

import { useEffect, useState } from "react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { RevenuePoint } from "@/types/order";

interface RevenueResponse {
  success: boolean;
  data?: {
    points: RevenuePoint[];
    totalRevenue: number;
    paidOrders: number;
  };
  message?: string;
}

export function RevenueChart() {
  const [data, setData] = useState<RevenuePoint[]>([]);
  const [totalRevenue, setTotalRevenue] = useState(0);
  const [paidOrders, setPaidOrders] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchRevenue() {
      setLoading(true);
      setError(null);

      try {
        const res = await fetch("/api/admin/analytics/revenue?days=30", {
          cache: "no-store",
        });
        const json: RevenueResponse = await res.json();

        if (!json.success || !json.data) {
          throw new Error(json.message ?? "Không thể lấy dữ liệu doanh thu");
        }

        setData(json.data.points);
        setTotalRevenue(json.data.totalRevenue);
        setPaidOrders(json.data.paidOrders);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Lỗi không xác định");
      } finally {
        setLoading(false);
      }
    }

    fetchRevenue();
  }, []);

  if (loading) {
    return (
      <div className="rounded-xl border bg-card p-4">Đang tải thống kê...</div>
    );
  }

  if (error) {
    return (
      <div className="rounded-xl border border-red-300 bg-red-50 p-4 text-red-700">
        {error}
      </div>
    );
  }

  if (data.length === 0) {
    return (
      <section className="space-y-2 rounded-2xl border border-primary/15 bg-white p-4 shadow-sm">
        <h2 className="text-lg font-semibold">Doanh thu 30 ngày gần nhất</h2>
        <p className="text-sm text-muted-foreground">
          Chưa có đơn hàng thanh toán trong khoảng thời gian đã chọn.
        </p>
      </section>
    );
  }

  return (
    <section className="space-y-4 rounded-2xl border border-primary/15 bg-white p-4 shadow-sm">
      <div className="grid gap-3 md:grid-cols-2">
        <div className="rounded-xl border border-primary/15 bg-[#fff8ef] p-3">
          <p className="text-sm text-muted-foreground">Tổng doanh thu (PAID)</p>
          <p className="text-2xl font-semibold">
            {totalRevenue.toLocaleString("vi-VN")} VND
          </p>
        </div>
        <div className="rounded-xl border border-primary/15 bg-[#fff8ef] p-3">
          <p className="text-sm text-muted-foreground">
            Tổng đơn đã thanh toán
          </p>
          <p className="text-2xl font-semibold">{paidOrders}</p>
        </div>
      </div>
      <div className="h-72 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="date" />
            <YAxis />
            <Tooltip />
            <Line
              type="monotone"
              dataKey="totalRevenue"
              stroke="var(--primary-color, #7a5132)"
              strokeWidth={3}
              dot={{ r: 3 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}
