"use client";

import Link from "next/link";
import { useMemo } from "react";
import { Search, ShoppingBag } from "lucide-react";
import { APP_NAME, SUPPORT_PHONE_LABEL } from "@/constants/app";
import { useCartStore } from "@/store/cart-store";

const categories = [
  { label: "Tủ hot", query: "tu" },
  { label: "Bàn ghế", query: "ban-ghe" },
  { label: "Bình gỗ", query: "binh-go" },
  { label: "Phòng khách", query: "phong-khach" },
];

export function SiteHeader() {
  const items = useCartStore((state) => state.items);
  const cartCount = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items],
  );

  return (
    <header className="sticky top-0 z-30 border-b border-white/30 bg-[#fff9f1]/90 backdrop-blur-md">
      <div className="mx-auto grid w-full max-w-7xl gap-3 px-4 py-4 md:px-6 lg:grid-cols-[auto_1fr_auto] lg:items-center">
        <Link
          href="/"
          className="flex items-center gap-2 text-lg font-semibold"
        >
          <span className="rounded-full border border-primary/40 bg-primary/10 p-2">
            <ShoppingBag className="size-4 text-primary" />
          </span>
          <span className="font-heading text-2xl">{APP_NAME}</span>
        </Link>

        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-2 text-[11px] text-muted-foreground">
            <span className="rounded-full border border-primary/20 bg-white px-3 py-1">
              Xưởng gỗ thủ công từ 2011
            </span>
            <span className="rounded-full border border-primary/20 bg-white px-3 py-1">
              Miễn phí tư vấn 1-1
            </span>
            <span className="rounded-full border border-primary/20 bg-white px-3 py-1">
              Hotline: {SUPPORT_PHONE_LABEL}
            </span>
          </div>

          <form action="/products" className="relative max-w-2xl">
            <Search className="pointer-events-none absolute left-3 top-3 size-4 text-muted-foreground" />
            <input
              type="text"
              name="q"
              placeholder="Tìm bàn ăn, tủ gỗ, giường gỗ..."
              className="w-full rounded-full border border-primary/20 bg-white px-10 py-2.5 text-sm shadow-sm"
            />
          </form>

          <nav className="flex flex-wrap items-center gap-2 text-xs font-medium text-muted-foreground">
            {categories.map((category) => (
              <Link
                key={category.query}
                href={`/products?category=${category.query}`}
                className="rounded-full border border-primary/20 bg-white px-3 py-1.5 transition hover:border-primary/50 hover:text-primary"
              >
                {category.label}
              </Link>
            ))}
          </nav>
        </div>

        <div className="flex items-center justify-start gap-2 lg:justify-end">
          <Link
            href="/checkout"
            className="inline-flex items-center gap-2 rounded-full border bg-white px-3 py-2 text-sm"
          >
            Giỏ hàng
            <span className="rounded-full bg-primary px-2 py-0.5 text-xs text-primary-foreground">
              {cartCount}
            </span>
          </Link>
          <Link
            href="/admin"
            className="rounded-full border border-primary/30 px-3 py-2 text-sm text-primary"
          >
            Quản trị
          </Link>
        </div>
      </div>
    </header>
  );
}
