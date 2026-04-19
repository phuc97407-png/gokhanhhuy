"use client";

import { useEffect, useMemo, useState } from "react";
import {
  ORDER_STATUSES,
  ORDER_STATUS_TRANSITIONS,
  type OrderStatus,
  PAYMENT_STATUSES,
  type PaymentStatus,
} from "@/constants/order";
import type { PaymentMethod } from "@/constants/payment";

interface OrderRow {
  id: string;
  orderCode: string;
  paymentMethod: PaymentMethod;
  paymentStatus: string;
  orderStatus: string;
  totalAmount: number;
  createdAt: string;
}

const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  NEW: "Chờ xác nhận",
  AWAITING_PAYMENT: "Chờ thanh toán",
  PAID: "Đã thanh toán",
  PROCESSING: "Đang xử lý",
  SHIPPING: "Đang giao",
  DELIVERED: "Hoàn thành",
};

const PAYMENT_STATUS_LABELS: Record<PaymentStatus, string> = {
  PENDING: "Chờ thanh toán",
  PAID: "Đã thanh toán",
  CANCELLED: "Đã hủy",
};

const STATUS_META: Record<OrderStatus, { note: string; chip: string }> = {
  NEW: {
    note: "Thông báo admin qua Email/Zalo để xử lý đơn mới",
    chip: "bg-sky-100 text-sky-700",
  },
  AWAITING_PAYMENT: {
    note: "Hiển thị QR và nội dung chuyển khoản theo mã đơn",
    chip: "bg-amber-100 text-amber-700",
  },
  PAID: {
    note: "Sẵn sàng chuyển sang xử lý và đóng gói",
    chip: "bg-emerald-100 text-emerald-700",
  },
  PROCESSING: {
    note: "Hệ thống đã trừ tồn kho trong database",
    chip: "bg-violet-100 text-violet-700",
  },
  SHIPPING: {
    note: "Cập nhật mã vận đơn và theo dõi tiến trình",
    chip: "bg-indigo-100 text-indigo-700",
  },
  DELIVERED: {
    note: "Ghi nhận doanh thu vào báo cáo",
    chip: "bg-lime-100 text-lime-700",
  },
};

const FLOW_ROWS = [
  {
    status: "Chờ xác nhận",
    meaning: "Khách vừa đặt hàng",
    action: "Gửi thông báo cho admin qua Email/Zalo",
  },
  {
    status: "Chờ thanh toán",
    meaning: "Khách chọn chuyển khoản",
    action: "Hiển thị mã QR + nội dung thanh toán theo mã đơn",
  },
  {
    status: "Đang xử lý",
    meaning: "Admin đã xác nhận đơn",
    action: "Trừ tồn kho trong hệ thống",
  },
  {
    status: "Đang giao",
    meaning: "Đơn rời xưởng để giao cho khách",
    action: "Cập nhật mã vận đơn nếu có",
  },
  {
    status: "Hoàn thành",
    meaning: "Khách đã nhận hàng",
    action: "Cộng doanh thu vào dashboard",
  },
];

function isOrderStatus(value: string): value is OrderStatus {
  return ORDER_STATUSES.includes(value as OrderStatus);
}

function isPaymentStatus(value: string): value is PaymentStatus {
  return PAYMENT_STATUSES.includes(value as PaymentStatus);
}

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedPaymentStatus, setSelectedPaymentStatus] = useState<
    PaymentStatus | "all"
  >("all");
  const [selectedOrderStatus, setSelectedOrderStatus] = useState<
    OrderStatus | "all"
  >("all");
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<
    PaymentMethod | "all"
  >("all");
  const [statusDraftByOrder, setStatusDraftByOrder] = useState<
    Record<string, OrderStatus | "">
  >({});

  async function refreshOrders() {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/admin/orders?limit=80", {
        cache: "no-store",
      });
      const json = await response.json();
      if (!json.success) {
        throw new Error(json.message ?? "Không thể tải danh sách đơn hàng");
      }
      setOrders(json.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Lỗi không xác định");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    async function loadInitialOrders() {
      setError(null);
      try {
        const response = await fetch("/api/admin/orders?limit=80", {
          cache: "no-store",
        });
        const json = await response.json();
        if (!json.success) {
          throw new Error(json.message ?? "Không thể tải danh sách đơn hàng");
        }
        setOrders(json.data);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Lỗi không xác định");
      } finally {
        setLoading(false);
      }
    }

    void loadInitialOrders();
  }, []);

  async function markPaid(orderId: string) {
    const response = await fetch(`/api/admin/orders/${orderId}/payment`, {
      method: "PATCH",
    });
    if (response.ok) {
      setOrders((prev) =>
        prev.map((order) =>
          order.id === orderId
            ? { ...order, paymentStatus: "PAID", orderStatus: "PAID" }
            : order,
        ),
      );
      return;
    }

    const json = await response.json();
    alert(json.message ?? "Không thể cập nhật thanh toán");
  }

  async function moveOrderStatus(orderId: string) {
    const nextStatus = statusDraftByOrder[orderId];
    if (!nextStatus) {
      alert("Vui lòng chọn trạng thái muốn chuyển");
      return;
    }

    const response = await fetch(`/api/admin/orders/${orderId}/status`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ orderStatus: nextStatus }),
    });

    if (!response.ok) {
      const json = await response.json();
      alert(json.message ?? "Không thể cập nhật trạng thái đơn");
      return;
    }

    setOrders((prev) =>
      prev.map((order) =>
        order.id === orderId ? { ...order, orderStatus: nextStatus } : order,
      ),
    );
    setStatusDraftByOrder((prev) => ({ ...prev, [orderId]: "" }));
  }

  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      const matchQuery =
        searchQuery.trim().length === 0 ||
        order.orderCode
          .toLowerCase()
          .includes(searchQuery.trim().toLowerCase());
      const matchPaymentStatus =
        selectedPaymentStatus === "all" ||
        order.paymentStatus === selectedPaymentStatus;
      const matchOrderStatus =
        selectedOrderStatus === "all" ||
        order.orderStatus === selectedOrderStatus;
      const matchPaymentMethod =
        selectedPaymentMethod === "all" ||
        order.paymentMethod === selectedPaymentMethod;

      return (
        matchQuery &&
        matchPaymentStatus &&
        matchOrderStatus &&
        matchPaymentMethod
      );
    });
  }, [
    orders,
    searchQuery,
    selectedOrderStatus,
    selectedPaymentMethod,
    selectedPaymentStatus,
  ]);

  const statusCounter = useMemo(() => {
    const result: Record<OrderStatus, number> = {
      NEW: 0,
      AWAITING_PAYMENT: 0,
      PAID: 0,
      PROCESSING: 0,
      SHIPPING: 0,
      DELIVERED: 0,
    };

    for (const order of orders) {
      if (isOrderStatus(order.orderStatus)) {
        result[order.orderStatus] += 1;
      }
    }

    return result;
  }, [orders]);

  const paidRevenue = useMemo(
    () =>
      orders
        .filter((order) => order.paymentStatus === "PAID")
        .reduce((sum, order) => sum + order.totalAmount, 0),
    [orders],
  );

  function resetFilters() {
    setSearchQuery("");
    setSelectedPaymentMethod("all");
    setSelectedPaymentStatus("all");
    setSelectedOrderStatus("all");
  }

  const summary = useMemo(() => {
    return {
      total: orders.length,
      pendingPayment: orders.filter(
        (order) => order.paymentStatus === "PENDING",
      ).length,
      processing: orders.filter((order) => order.orderStatus === "PROCESSING")
        .length,
      shipping: orders.filter((order) => order.orderStatus === "SHIPPING")
        .length,
    };
  }, [orders]);

  if (loading) {
    return (
      <div className="rounded-2xl border bg-white p-4">
        Đang tải đơn hàng...
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-red-300 bg-red-50 p-4 text-red-700">
        {error}
      </div>
    );
  }

  return (
    <section className="space-y-5">
      <header>
        <p className="text-xs uppercase tracking-[0.2em] text-primary">
          Orders
        </p>
        <h1 className="text-3xl font-bold">Quản lý đơn hàng và thanh toán</h1>
        <p className="text-sm text-muted-foreground">
          Theo dõi trạng thái từng đơn, xác nhận thanh toán thủ công và chuyển
          luồng xử lý theo đúng tiến trình vận hành.
        </p>
      </header>

      <section className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
        <article className="rounded-2xl border border-primary/15 bg-white p-4">
          <p className="text-sm text-muted-foreground">Tổng đơn</p>
          <p className="mt-1 text-2xl font-semibold">{summary.total}</p>
        </article>
        <article className="rounded-2xl border border-primary/15 bg-white p-4">
          <p className="text-sm text-muted-foreground">Chờ thanh toán</p>
          <p className="mt-1 text-2xl font-semibold">
            {summary.pendingPayment}
          </p>
        </article>
        <article className="rounded-2xl border border-primary/15 bg-white p-4">
          <p className="text-sm text-muted-foreground">Đang xử lý</p>
          <p className="mt-1 text-2xl font-semibold">{summary.processing}</p>
        </article>
        <article className="rounded-2xl border border-primary/15 bg-white p-4">
          <p className="text-sm text-muted-foreground">Đang giao</p>
          <p className="mt-1 text-2xl font-semibold">{summary.shipping}</p>
        </article>
      </section>

      <section className="grid gap-3 rounded-2xl border border-primary/15 bg-white p-4 md:grid-cols-2 xl:grid-cols-4">
        {ORDER_STATUSES.map((status) => (
          <article
            key={status}
            className="rounded-xl border border-primary/15 p-3"
          >
            <p className="text-xs uppercase tracking-[0.15em] text-muted-foreground">
              {ORDER_STATUS_LABELS[status]}
            </p>
            <p className="mt-1 text-xl font-semibold">
              {statusCounter[status]}
            </p>
          </article>
        ))}
      </section>

      <section className="grid gap-3 rounded-2xl border border-primary/15 bg-white p-4 md:grid-cols-2 xl:grid-cols-[1fr_1fr_1fr_auto_auto]">
        <input
          type="text"
          value={searchQuery}
          onChange={(event) => setSearchQuery(event.target.value)}
          placeholder="Tìm theo mã đơn..."
          className="rounded-full border border-primary/25 bg-white px-4 py-2 text-sm"
        />
        <select
          value={selectedPaymentMethod}
          onChange={(event) =>
            setSelectedPaymentMethod(
              event.target.value as PaymentMethod | "all",
            )
          }
          className="rounded-full border border-primary/25 bg-white px-4 py-2 text-sm"
        >
          <option value="all">Tất cả phương thức</option>
          <option value="COD">COD</option>
          <option value="BANK_TRANSFER">Chuyển khoản</option>
        </select>
        <select
          value={selectedPaymentStatus}
          onChange={(event) =>
            setSelectedPaymentStatus(
              event.target.value as PaymentStatus | "all",
            )
          }
          className="rounded-full border border-primary/25 bg-white px-4 py-2 text-sm"
        >
          <option value="all">Tất cả thanh toán</option>
          {PAYMENT_STATUSES.map((status) => (
            <option key={status} value={status}>
              {PAYMENT_STATUS_LABELS[status]}
            </option>
          ))}
        </select>
        <select
          value={selectedOrderStatus}
          onChange={(event) =>
            setSelectedOrderStatus(event.target.value as OrderStatus | "all")
          }
          className="rounded-full border border-primary/25 bg-white px-4 py-2 text-sm"
        >
          <option value="all">Tất cả trạng thái</option>
          {ORDER_STATUSES.map((status) => (
            <option key={status} value={status}>
              {ORDER_STATUS_LABELS[status]}
            </option>
          ))}
        </select>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => refreshOrders()}
            className="rounded-full border border-primary/30 px-3 py-1.5 text-xs"
          >
            Làm mới
          </button>
          <button
            type="button"
            onClick={resetFilters}
            className="rounded-full border border-primary/30 px-3 py-1.5 text-xs"
          >
            Xóa lọc
          </button>
        </div>
      </section>

      <section className="rounded-2xl border border-primary/15 bg-white p-4">
        <h2 className="text-lg font-semibold">Flow xử lý đơn hàng</h2>
        <div className="mt-3 overflow-x-auto rounded-xl border">
          <table className="w-full min-w-[700px] text-left text-sm">
            <thead className="bg-[#f6efe5]">
              <tr>
                <th className="px-3 py-2">Trạng thái đơn</th>
                <th className="px-3 py-2">Ý nghĩa</th>
                <th className="px-3 py-2">Hành động hệ thống</th>
              </tr>
            </thead>
            <tbody>
              {FLOW_ROWS.map((row) => (
                <tr key={row.status} className="border-t">
                  <td className="px-3 py-2 font-medium">{row.status}</td>
                  <td className="px-3 py-2">{row.meaning}</td>
                  <td className="px-3 py-2 text-muted-foreground">
                    {row.action}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <div className="overflow-x-auto rounded-2xl border border-primary/15 bg-white">
        <table className="w-full min-w-[980px] text-left text-sm">
          <thead className="bg-[#f6efe5]">
            <tr>
              <th className="px-3 py-2">Mã đơn</th>
              <th className="px-3 py-2">Thanh toán</th>
              <th className="px-3 py-2">Phương thức</th>
              <th className="px-3 py-2">Trạng thái đơn</th>
              <th className="px-3 py-2">Thông điệp hệ thống</th>
              <th className="px-3 py-2">Tổng tiền</th>
              <th className="px-3 py-2">Ngày tạo</th>
              <th className="px-3 py-2">Hành động</th>
            </tr>
          </thead>
          <tbody>
            {filteredOrders.map((order) => {
              const orderStatus = isOrderStatus(order.orderStatus)
                ? order.orderStatus
                : null;
              const paymentStatus = isPaymentStatus(order.paymentStatus)
                ? order.paymentStatus
                : null;
              const status = orderStatus
                ? STATUS_META[orderStatus]
                : {
                    note: "Không có mô tả",
                    chip: "bg-muted text-muted-foreground",
                  };
              const transitionOptions = orderStatus
                ? ORDER_STATUS_TRANSITIONS[orderStatus]
                : [];

              return (
                <tr key={order.id} className="border-t">
                  <td className="px-3 py-2 font-medium">{order.orderCode}</td>
                  <td className="px-3 py-2">
                    <span
                      className={`rounded-full px-2 py-1 text-xs ${
                        order.paymentStatus === "PAID"
                          ? "bg-emerald-100 text-emerald-700"
                          : "bg-amber-100 text-amber-700"
                      }`}
                    >
                      {paymentStatus
                        ? PAYMENT_STATUS_LABELS[paymentStatus]
                        : order.paymentStatus}
                    </span>
                  </td>
                  <td className="px-3 py-2">
                    {order.paymentMethod === "COD" ? "COD" : "Chuyển khoản"}
                  </td>
                  <td className="px-3 py-2">
                    <span
                      className={`rounded-full px-2 py-1 text-xs ${status.chip}`}
                    >
                      {orderStatus
                        ? ORDER_STATUS_LABELS[orderStatus]
                        : order.orderStatus}
                    </span>
                  </td>
                  <td className="px-3 py-2 text-xs text-muted-foreground">
                    {status.note}
                  </td>
                  <td className="px-3 py-2">
                    {order.totalAmount.toLocaleString("vi-VN")} VND
                  </td>
                  <td className="px-3 py-2">
                    {new Date(order.createdAt).toLocaleDateString("vi-VN")}
                  </td>
                  <td className="px-3 py-2">
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        disabled={order.paymentStatus === "PAID"}
                        onClick={() => markPaid(order.id)}
                        className="rounded-full border px-2.5 py-1 text-xs disabled:opacity-50"
                      >
                        Xác nhận thanh toán
                      </button>
                      {transitionOptions.length > 0 ? (
                        <>
                          <select
                            value={statusDraftByOrder[order.id] ?? ""}
                            onChange={(event) =>
                              setStatusDraftByOrder((prev) => ({
                                ...prev,
                                [order.id]: event.target.value as OrderStatus,
                              }))
                            }
                            className="rounded-full border border-primary/30 px-2 py-1 text-xs"
                          >
                            <option value="">Chọn trạng thái</option>
                            {transitionOptions.map((nextStatus) => (
                              <option key={nextStatus} value={nextStatus}>
                                {ORDER_STATUS_LABELS[nextStatus]}
                              </option>
                            ))}
                          </select>
                          <button
                            type="button"
                            onClick={() => moveOrderStatus(order.id)}
                            className="rounded-full bg-primary px-2.5 py-1 text-xs text-primary-foreground"
                          >
                            Cập nhật
                          </button>
                        </>
                      ) : (
                        <span className="text-xs text-muted-foreground">
                          Không có bước tiếp theo
                        </span>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <section className="rounded-2xl border border-primary/15 bg-white p-4">
        <p className="text-sm text-muted-foreground">
          Đơn đang hiển thị:{" "}
          <span className="font-medium text-foreground">
            {filteredOrders.length}
          </span>{" "}
          / {orders.length}
        </p>
        <p className="mt-1 text-sm text-muted-foreground">
          Doanh thu từ đơn đã thanh toán:{" "}
          <span className="font-medium text-foreground">
            {paidRevenue.toLocaleString("vi-VN")} VND
          </span>
        </p>
      </section>
    </section>
  );
}
