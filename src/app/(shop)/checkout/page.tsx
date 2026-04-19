"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import {
  ArrowLeft,
  Banknote,
  CheckCircle2,
  CreditCard,
  MapPin,
  Minus,
  Package,
  Phone,
  Plus,
  ShieldCheck,
  Store,
  Trash2,
  Truck,
  User,
  Wallet,
} from "lucide-react";
import { buildVietQrUrl } from "@/lib/vietqr";
import { useCartStore } from "@/store/cart-store";

type PaymentMethod = "BANK_TRANSFER" | "COD";
type ShippingMethod = "DELIVERY" | "PICKUP";

interface OrderApiResult {
  success: boolean;
  data?: {
    orderCode: string;
    paymentMethod: PaymentMethod;
    totalAmount: number;
  };
  message?: string;
}

const shippingOptions: {
  value: ShippingMethod;
  label: string;
  desc: string;
  fee: number;
  icon: typeof Truck;
}[] = [
  {
    value: "DELIVERY",
    label: "Giao hàng tận nơi",
    desc: "Giao trong 3-5 ngày làm việc (nội thành HCM)",
    fee: 50000,
    icon: Truck,
  },
  {
    value: "PICKUP",
    label: "Nhận tại xưởng",
    desc: "182/2 Lương Văn Nho, Cần Thạnh, Cần Giờ, HCM",
    fee: 0,
    icon: Store,
  },
];

const paymentOptions: {
  value: PaymentMethod;
  label: string;
  desc: string;
  icon: typeof Banknote;
}[] = [
  {
    value: "BANK_TRANSFER",
    label: "Chuyển khoản ngân hàng",
    desc: "Quét mã QR hoặc chuyển khoản thủ công",
    icon: CreditCard,
  },
  {
    value: "COD",
    label: "Thanh toán khi nhận hàng",
    desc: "Thanh toán bằng tiền mặt khi nhận hàng",
    icon: Banknote,
  },
];

export default function CheckoutPage() {
  const cartItems = useCartStore((state) => state.items);
  const cartTotal = useCartStore((state) => state.total());
  const clearCart = useCartStore((state) => state.clearCart);
  const removeItem = useCartStore((state) => state.removeItem);
  const updateQuantity = useCartStore((state) => state.updateQuantity);

  const [payload, setPayload] = useState({
    customerName: "",
    customerPhone: "",
    customerAddress: "",
    note: "",
    paymentMethod: "BANK_TRANSFER" as PaymentMethod,
  });
  const [shippingMethod, setShippingMethod] =
    useState<ShippingMethod>("DELIVERY");
  const [result, setResult] = useState<string | null>(null);
  const [orderCode, setOrderCode] = useState<string | null>(null);
  const [transferQrUrl, setTransferQrUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const shippingFee =
    shippingOptions.find((s) => s.value === shippingMethod)?.fee ?? 0;
  const grandTotal = cartTotal + shippingFee;

  async function submitOrder() {
    if (cartItems.length === 0) return;
    if (!payload.customerName || !payload.customerPhone) return;
    if (shippingMethod === "DELIVERY" && !payload.customerAddress) return;

    setLoading(true);
    setResult(null);
    setTransferQrUrl(null);

    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...payload,
          customerAddress:
            shippingMethod === "PICKUP"
              ? "Nhận tại xưởng - 182/2 Lương Văn Nho, Cần Thạnh, Cần Giờ"
              : payload.customerAddress,
          note: payload.note
            ? `${payload.note} | Phí vận chuyển: ${shippingFee.toLocaleString("vi-VN")}đ`
            : `Phí vận chuyển: ${shippingFee.toLocaleString("vi-VN")}đ`,
          items: cartItems.map((item) => ({
            variantId: item.variantId,
            quantity: item.quantity,
          })),
        }),
      });
      const json: OrderApiResult = await response.json();

      if (!response.ok) {
        throw new Error(json.message ?? "Không thể tạo đơn hàng");
      }

      const code = json.data?.orderCode;
      if (!code) throw new Error("Không nhận được mã đơn hàng");

      setOrderCode(code);

      if (json.data?.paymentMethod === "BANK_TRANSFER") {
        const qrUrl = buildVietQrUrl(code, json.data.totalAmount);
        setTransferQrUrl(qrUrl);
        setResult("Đơn hàng đã được tạo! Vui lòng chuyển khoản theo thông tin bên dưới.");
      } else {
        setResult("Đặt hàng thành công! Đơn hàng sẽ được xử lý và giao đến bạn.");
      }

      clearCart();
    } catch (error) {
      setResult(
        error instanceof Error ? error.message : "Đã có lỗi xảy ra",
      );
    } finally {
      setLoading(false);
    }
  }

  // Success state
  if (orderCode && result) {
    return (
      <section className="mx-auto max-w-2xl space-y-6 py-10 text-center">
        <div className="mx-auto flex size-20 items-center justify-center rounded-full bg-green-100">
          <CheckCircle2 className="size-10 text-green-600" />
        </div>
        <h1 className="text-3xl font-semibold">Đặt hàng thành công!</h1>
        <p className="text-muted-foreground">
          Mã đơn hàng:{" "}
          <span className="rounded-lg bg-primary/10 px-3 py-1 font-mono font-semibold text-primary">
            {orderCode}
          </span>
        </p>
        <p className="text-sm text-muted-foreground">{result}</p>

        {transferQrUrl && (
          <div className="mx-auto max-w-xs space-y-3 rounded-2xl border border-primary/15 bg-white p-5">
            <p className="text-sm font-semibold">Mã QR chuyển khoản</p>
            <Image
              src={transferQrUrl}
              alt="Mã QR chuyển khoản"
              width={240}
              height={240}
              className="mx-auto rounded-lg border bg-white"
            />
            <p className="text-xs text-muted-foreground">
              Nội dung chuyển khoản: <strong>DH {orderCode}</strong>
            </p>
          </div>
        )}

        <div className="flex justify-center gap-3 pt-2">
          <Link
            href="/"
            className="rounded-full border border-primary/30 px-5 py-2.5 text-sm transition-colors hover:bg-primary/5"
          >
            Về trang chủ
          </Link>
          <Link
            href="/products"
            className="rounded-full bg-primary px-5 py-2.5 text-sm text-primary-foreground"
          >
            Tiếp tục mua hàng
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section className="space-y-5">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-sm text-muted-foreground">
        <Link href="/" className="hover:text-primary">
          Trang chủ
        </Link>
        <span>/</span>
        <Link href="/products" className="hover:text-primary">
          Sản phẩm
        </Link>
        <span>/</span>
        <span className="text-foreground">Thanh toán</span>
      </nav>

      <header className="space-y-1">
        <h1 className="text-3xl font-semibold">Thanh toán đơn hàng</h1>
        <p className="text-sm text-muted-foreground">
          Kiểm tra giỏ hàng, chọn hình thức nhận hàng và thanh toán.
        </p>
      </header>

      <div className="grid gap-5 lg:grid-cols-[1fr_0.42fr]">
        {/* Left column */}
        <div className="space-y-5">
          {/* Cart items */}
          <div className="rounded-3xl border border-primary/15 bg-white/90 p-5 shadow-sm">
            <h2 className="mb-3 flex items-center gap-2 text-lg font-semibold">
              <Package className="size-5 text-primary" />
              Giỏ hàng ({cartItems.length} sản phẩm)
            </h2>

            {cartItems.length === 0 ? (
              <div className="py-8 text-center">
                <Package className="mx-auto mb-2 size-10 text-muted-foreground/30" />
                <p className="text-muted-foreground">
                  Giỏ hàng trống.{" "}
                  <Link href="/products" className="text-primary hover:underline">
                    Xem sản phẩm
                  </Link>
                </p>
              </div>
            ) : (
              <div className="divide-y divide-primary/10">
                {cartItems.map((item) => (
                  <div
                    key={item.variantId}
                    className="flex items-center gap-3 py-3"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="font-medium">{item.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {item.variantLabel}
                      </p>
                      <p className="mt-0.5 text-sm font-semibold text-primary">
                        {item.price.toLocaleString("vi-VN")}đ
                      </p>
                    </div>

                    {/* Quantity controls */}
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() =>
                          updateQuantity(item.variantId, item.quantity - 1)
                        }
                        className="flex size-8 items-center justify-center rounded-lg border border-primary/20 transition-colors hover:bg-primary/5"
                      >
                        <Minus className="size-3.5" />
                      </button>
                      <span className="w-8 text-center text-sm font-semibold">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          updateQuantity(item.variantId, item.quantity + 1)
                        }
                        className="flex size-8 items-center justify-center rounded-lg border border-primary/20 transition-colors hover:bg-primary/5"
                      >
                        <Plus className="size-3.5" />
                      </button>
                    </div>

                    {/* Subtotal */}
                    <p className="w-28 text-right text-sm font-semibold">
                      {(item.price * item.quantity).toLocaleString("vi-VN")}đ
                    </p>

                    {/* Remove */}
                    <button
                      type="button"
                      onClick={() => removeItem(item.variantId)}
                      className="flex size-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-red-50 hover:text-red-500"
                    >
                      <Trash2 className="size-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Customer info */}
          <div className="rounded-3xl border border-primary/15 bg-white/90 p-5 shadow-sm">
            <h2 className="mb-3 flex items-center gap-2 text-lg font-semibold">
              <User className="size-5 text-primary" />
              Thông tin người nhận
            </h2>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1">
                <label className="text-sm font-medium">
                  Họ và tên <span className="text-red-500">*</span>
                </label>
                <input
                  className="w-full rounded-xl border border-primary/20 bg-[#fff8ef] px-4 py-2.5 text-sm outline-none focus:border-primary focus:ring-1 focus:ring-primary/30"
                  placeholder="Nguyễn Văn A"
                  value={payload.customerName}
                  onChange={(e) =>
                    setPayload((s) => ({ ...s, customerName: e.target.value }))
                  }
                />
              </div>

              <div className="space-y-1">
                <label className="text-sm font-medium">
                  Số điện thoại <span className="text-red-500">*</span>
                </label>
                <input
                  className="w-full rounded-xl border border-primary/20 bg-[#fff8ef] px-4 py-2.5 text-sm outline-none focus:border-primary focus:ring-1 focus:ring-primary/30"
                  placeholder="0912 345 678"
                  value={payload.customerPhone}
                  onChange={(e) =>
                    setPayload((s) => ({
                      ...s,
                      customerPhone: e.target.value,
                    }))
                  }
                />
              </div>
            </div>

            {shippingMethod === "DELIVERY" && (
              <div className="mt-3 space-y-1">
                <label className="text-sm font-medium">
                  Địa chỉ giao hàng <span className="text-red-500">*</span>
                </label>
                <input
                  className="w-full rounded-xl border border-primary/20 bg-[#fff8ef] px-4 py-2.5 text-sm outline-none focus:border-primary focus:ring-1 focus:ring-primary/30"
                  placeholder="Số nhà, đường, phường, quận, thành phố"
                  value={payload.customerAddress}
                  onChange={(e) =>
                    setPayload((s) => ({
                      ...s,
                      customerAddress: e.target.value,
                    }))
                  }
                />
              </div>
            )}

            <div className="mt-3 space-y-1">
              <label className="text-sm font-medium">Ghi chú đơn hàng</label>
              <textarea
                className="min-h-[70px] w-full rounded-xl border border-primary/20 bg-[#fff8ef] px-4 py-2.5 text-sm outline-none focus:border-primary focus:ring-1 focus:ring-primary/30"
                placeholder="VD: Giao buổi chiều, gọi trước 30 phút..."
                value={payload.note}
                onChange={(e) =>
                  setPayload((s) => ({ ...s, note: e.target.value }))
                }
              />
            </div>
          </div>

          {/* Shipping method */}
          <div className="rounded-3xl border border-primary/15 bg-white/90 p-5 shadow-sm">
            <h2 className="mb-3 flex items-center gap-2 text-lg font-semibold">
              <Truck className="size-5 text-primary" />
              Hình thức nhận hàng
            </h2>

            <div className="grid gap-2 sm:grid-cols-2">
              {shippingOptions.map((opt) => {
                const Icon = opt.icon;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setShippingMethod(opt.value)}
                    className={`rounded-xl border p-4 text-left transition-all ${
                      shippingMethod === opt.value
                        ? "border-primary bg-primary/5 ring-1 ring-primary/30"
                        : "border-primary/15 bg-[#fff8ef] hover:border-primary/30"
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <Icon className="size-5 text-primary" />
                      <span className="text-sm font-medium">{opt.label}</span>
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {opt.desc}
                    </p>
                    <p className="mt-1.5 text-sm font-semibold text-primary">
                      {opt.fee === 0
                        ? "Miễn phí"
                        : `${opt.fee.toLocaleString("vi-VN")}đ`}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Payment method */}
          <div className="rounded-3xl border border-primary/15 bg-white/90 p-5 shadow-sm">
            <h2 className="mb-3 flex items-center gap-2 text-lg font-semibold">
              <Wallet className="size-5 text-primary" />
              Phương thức thanh toán
            </h2>

            <div className="grid gap-2 sm:grid-cols-2">
              {paymentOptions.map((opt) => {
                const Icon = opt.icon;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() =>
                      setPayload((s) => ({
                        ...s,
                        paymentMethod: opt.value,
                      }))
                    }
                    className={`rounded-xl border p-4 text-left transition-all ${
                      payload.paymentMethod === opt.value
                        ? "border-primary bg-primary/5 ring-1 ring-primary/30"
                        : "border-primary/15 bg-[#fff8ef] hover:border-primary/30"
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <Icon className="size-5 text-primary" />
                      <span className="text-sm font-medium">{opt.label}</span>
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {opt.desc}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right column - Order summary */}
        <div className="space-y-4 lg:sticky lg:top-40 lg:self-start">
          <div className="rounded-3xl border border-primary/15 bg-white/90 p-5 shadow-sm">
            <h3 className="mb-3 text-lg font-semibold">Tổng đơn hàng</h3>

            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">
                  Tạm tính ({cartItems.length} sản phẩm)
                </span>
                <span>{cartTotal.toLocaleString("vi-VN")}đ</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Phí vận chuyển</span>
                <span>
                  {shippingFee === 0
                    ? "Miễn phí"
                    : `${shippingFee.toLocaleString("vi-VN")}đ`}
                </span>
              </div>
              <div className="border-t border-primary/10 pt-2">
                <div className="flex justify-between text-base font-bold">
                  <span>Tổng cộng</span>
                  <span className="text-primary">
                    {grandTotal.toLocaleString("vi-VN")}đ
                  </span>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={submitOrder}
              disabled={loading || cartItems.length === 0}
              className="mt-4 w-full rounded-xl bg-primary py-3 text-sm font-semibold text-primary-foreground transition-colors hover:brightness-110 disabled:opacity-50"
            >
              {loading ? "Đang xử lý..." : "Đặt hàng"}
            </button>

            {result && !orderCode && (
              <p className="mt-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-600">
                {result}
              </p>
            )}
          </div>

          {/* Trust signals */}
          <div className="space-y-2 rounded-3xl border border-primary/15 bg-white/90 p-5 shadow-sm">
            {[
              { icon: ShieldCheck, text: "Bảo hành kết cấu 24-36 tháng" },
              { icon: Truck, text: "Giao hàng cẩn thận, đóng gói chắc chắn" },
              { icon: Phone, text: "Hỗ trợ 24/7: 0986 975 114" },
            ].map((item) => (
              <div
                key={item.text}
                className="flex items-center gap-2.5 rounded-xl border border-primary/10 bg-[#fff8ef] px-3 py-2"
              >
                <item.icon className="size-4 shrink-0 text-primary" />
                <span className="text-xs">{item.text}</span>
              </div>
            ))}
          </div>

          <Link
            href="/products"
            className="flex items-center justify-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-primary"
          >
            <ArrowLeft className="size-4" />
            Tiếp tục mua sắm
          </Link>
        </div>
      </div>
    </section>
  );
}
