"use client";

/* eslint-disable @next/next/no-img-element */

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Grid3X3, ListFilter, Star, ShoppingBag } from "lucide-react";
import { ZALO_CHAT_URL } from "@/constants/app";
import { useCartStore } from "@/store/cart-store";

interface ProductApiItem {
  id: string;
  name: string;
  description?: string | null;
  category?: { name: string };
  images?: Array<{ id: string; url: string }>;
  variants: Array<{
    id: string;
    price: number | string;
    material: string;
    color: string;
    stock?: number;
  }>;
}

const fallbackProducts: ProductApiItem[] = [
  {
    id: "demo-1",
    name: "Bàn ăn gỗ sồi 6 ghế",
    description: "Mặt bàn dày, phủ sơn lau mờ, phù hợp căn hộ và nhà phố.",
    category: { name: "Bàn ăn" },
    images: [
      {
        id: "img-1",
        url: "https://images.unsplash.com/photo-1617104551722-3b2d513664ef?auto=format&fit=crop&w=1200&q=80",
      },
    ],
    variants: [
      {
        id: "demo-variant-1",
        price: 12900000,
        material: "Gỗ sồi",
        color: "Natural",
        stock: 4,
      },
    ],
  },
  {
    id: "demo-2",
    name: "Tủ giày gỗ óc chó",
    description:
      "Kích thước tối ưu cho khu vực ra vào, bố trí ngăn để giày dép.",
    category: { name: "Tủ kệ" },
    images: [
      {
        id: "img-2",
        url: "https://images.unsplash.com/photo-1616486029423-aaa4789e8c9a?auto=format&fit=crop&w=1200&q=80",
      },
    ],
    variants: [
      {
        id: "demo-variant-2",
        price: 5400000,
        material: "Gỗ óc chó",
        color: "Walnut",
        stock: 10,
      },
    ],
  },
];

function getColorPreview(color: string) {
  const normalized = color
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();

  if (normalized.includes("walnut") || normalized.includes("oc cho")) {
    return "#4f3424";
  }
  if (normalized.includes("trang") || normalized.includes("white")) {
    return "#ece6dc";
  }
  if (normalized.includes("den") || normalized.includes("black")) {
    return "#2f2926";
  }
  if (normalized.includes("natural") || normalized.includes("tu nhien")) {
    return "#be9464";
  }
  if (normalized.includes("do") || normalized.includes("red")) {
    return "#7f2f1f";
  }

  return "#9b7653";
}

/* ---------- Mock helpers (seed từ product ID) ---------- */
function simpleHash(str: string) {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = (hash * 31 + str.charCodeAt(i)) | 0;
  }
  return Math.abs(hash);
}

function getMockSalePercent(id: string) {
  const h = simpleHash(id + "sale");
  if (h % 10 < 4) return 0;
  return 10 + (h % 41);
}

function getMockRating(id: string) {
  const h = simpleHash(id + "rating");
  return +(4 + (h % 11) / 10).toFixed(1);
}

function getMockReviewCount(id: string) {
  const h = simpleHash(id + "review");
  return 20 + (h % 480);
}

function getMockSoldCount(id: string) {
  const h = simpleHash(id + "sold");
  return 50 + (h % 1951);
}

function formatSoldCount(count: number) {
  if (count >= 1000) return `${(count / 1000).toFixed(1)}K`;
  return `${count}`;
}

function StarRating({ rating, reviewCount }: { rating: number; reviewCount: number }) {
  const fullStars = Math.floor(rating);
  const hasHalf = rating - fullStars >= 0.5;
  return (
    <div className="flex items-center gap-1.5">
      <div className="flex items-center gap-0.5">
        {Array.from({ length: 5 }).map((_, i) => (
          <Star
            key={i}
            className={`size-3.5 ${
              i < fullStars
                ? "fill-amber-400 text-amber-400"
                : i === fullStars && hasHalf
                  ? "fill-amber-400/50 text-amber-400"
                  : "fill-transparent text-gray-300"
            }`}
          />
        ))}
      </div>
      <span className="text-xs text-muted-foreground">
        {rating} ({reviewCount})
      </span>
    </div>
  );
}
/* ---------- End mock helpers ---------- */

function getPriceRange(variants: ProductApiItem["variants"]) {
  if (variants.length === 0) {
    return "Liên hệ";
  }

  const prices = variants.map((variant) => Number(variant.price));
  const min = Math.min(...prices);
  const max = Math.max(...prices);

  if (min === max) {
    return `${min.toLocaleString("vi-VN")} VND`;
  }

  return `${min.toLocaleString("vi-VN")} - ${max.toLocaleString("vi-VN")} VND`;
}

function normalizeText(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[-_]/g, " ")
    .trim();
}

const PRICE_FILTERS = [
  {
    key: "all",
    label: "Tất cả mức giá",
    min: 0,
    max: Number.POSITIVE_INFINITY,
  },
  { key: "under-5", label: "Dưới 5 triệu", min: 0, max: 5_000_000 },
  { key: "5-10", label: "5 - 10 triệu", min: 5_000_000, max: 10_000_000 },
  { key: "10-20", label: "10 - 20 triệu", min: 10_000_000, max: 20_000_000 },
  {
    key: "over-20",
    label: "Trên 20 triệu",
    min: 20_000_000,
    max: Number.POSITIVE_INFINITY,
  },
] as const;

function getInitialSearchContext() {
  if (typeof window === "undefined") {
    return { q: "", category: "" };
  }

  const params = new URLSearchParams(window.location.search);

  return {
    q: params.get("q") ?? "",
    category: params.get("category") ?? "",
  };
}

export default function ProductsPage() {
  const [searchContext] = useState(getInitialSearchContext);
  const [products, setProducts] = useState<ProductApiItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState(searchContext.q);
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedMaterial, setSelectedMaterial] = useState("all");
  const [selectedPriceFilter, setSelectedPriceFilter] =
    useState<(typeof PRICE_FILTERS)[number]["key"]>("all");
  const [sortBy, setSortBy] = useState("newest");
  const [currentPage, setCurrentPage] = useState(1);
  const categoryHint = searchContext.category;
  const addItem = useCartStore((state) => state.addItem);

  useEffect(() => {
    async function fetchProducts() {
      try {
        const response = await fetch("/api/products", { cache: "no-store" });
        const json = await response.json();

        if (json?.success && Array.isArray(json.data) && json.data.length > 0) {
          setProducts(json.data);
          return;
        }

        setProducts(fallbackProducts);
      } catch {
        setProducts(fallbackProducts);
      } finally {
        setLoading(false);
      }
    }

    fetchProducts();
  }, []);

  const list = useMemo(
    () => (products.length > 0 ? products : fallbackProducts),
    [products],
  );

  const categories = useMemo(() => {
    const names = new Set(
      list
        .map((product) => product.category?.name)
        .filter((name): name is string => Boolean(name)),
    );

    return ["all", ...Array.from(names)];
  }, [list]);

  const materials = useMemo(() => {
    const names = new Set(
      list.flatMap((product) =>
        product.variants.map((variant) => variant.material),
      ),
    );

    return ["all", ...Array.from(names)];
  }, [list]);

  const filteredProducts = useMemo(() => {
    let result = [...list];

    if (selectedCategory !== "all") {
      result = result.filter(
        (product) => product.category?.name === selectedCategory,
      );
    } else if (categoryHint.trim()) {
      const normalizedHint = normalizeText(categoryHint);
      result = result.filter((product) =>
        normalizeText(product.category?.name ?? "").includes(normalizedHint),
      );
    }

    if (selectedMaterial !== "all") {
      result = result.filter((product) =>
        product.variants.some(
          (variant) => variant.material === selectedMaterial,
        ),
      );
    }

    if (selectedPriceFilter !== "all") {
      const selectedRange = PRICE_FILTERS.find(
        (filter) => filter.key === selectedPriceFilter,
      );

      if (selectedRange) {
        result = result.filter((product) => {
          const minProductPrice = Math.min(
            ...product.variants.map((variant) => Number(variant.price)),
          );

          return (
            minProductPrice >= selectedRange.min &&
            minProductPrice < selectedRange.max
          );
        });
      }
    }

    if (query.trim()) {
      const keyword = query.toLowerCase();
      result = result.filter((product) => {
        const materialText = product.variants
          .map((variant) => `${variant.material} ${variant.color}`)
          .join(" ")
          .toLowerCase();

        return (
          product.name.toLowerCase().includes(keyword) ||
          (product.description ?? "").toLowerCase().includes(keyword) ||
          materialText.includes(keyword)
        );
      });
    }

    if (sortBy === "price-asc") {
      result.sort(
        (a, b) =>
          Math.min(...a.variants.map((variant) => Number(variant.price))) -
          Math.min(...b.variants.map((variant) => Number(variant.price))),
      );
    }

    if (sortBy === "price-desc") {
      result.sort(
        (a, b) =>
          Math.max(...b.variants.map((variant) => Number(variant.price))) -
          Math.max(...a.variants.map((variant) => Number(variant.price))),
      );
    }

    return result;
  }, [
    categoryHint,
    list,
    query,
    selectedCategory,
    selectedMaterial,
    selectedPriceFilter,
    sortBy,
  ]);

  const pageSize = 9;
  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);

  const paginatedProducts = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return filteredProducts.slice(start, start + pageSize);
  }, [filteredProducts, safePage]);

  const activeFilterChips = [
    selectedCategory !== "all" ? `Danh mục: ${selectedCategory}` : null,
    selectedMaterial !== "all" ? `Chất liệu: ${selectedMaterial}` : null,
    selectedPriceFilter !== "all"
      ? `Mức giá: ${
          PRICE_FILTERS.find((filter) => filter.key === selectedPriceFilter)
            ?.label
        }`
      : null,
    query.trim() ? `Từ khóa: "${query.trim()}"` : null,
  ].filter(Boolean);

  return (
    <section className="space-y-6 pb-6">
      <header className="rounded-3xl border border-primary/20 bg-white/90 p-5 shadow-sm md:p-6">
        <p className="text-xs uppercase tracking-[0.2em] text-primary">
          Showroom
        </p>
        <h1 className="text-4xl font-semibold">Danh sách sản phẩm gỗ</h1>
        <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
          Chọn biến thể theo chất liệu và màu sơn, xem giá theo từng cấu hình và
          đặt hàng trực tiếp trên website.
        </p>
        <div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-5">
          <input
            type="text"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setCurrentPage(1);
            }}
            placeholder="Tìm theo tên, chất liệu, màu sơn..."
            className="rounded-full border border-primary/25 bg-white px-4 py-2 text-sm"
          />
          <select
            value={selectedCategory}
            onChange={(event) => {
              setSelectedCategory(event.target.value);
              setCurrentPage(1);
            }}
            className="rounded-full border border-primary/25 bg-white px-4 py-2 text-sm"
          >
            {categories.map((category) => (
              <option key={category} value={category}>
                {category === "all" ? "Tất cả danh mục" : category}
              </option>
            ))}
          </select>
          <select
            value={selectedMaterial}
            onChange={(event) => {
              setSelectedMaterial(event.target.value);
              setCurrentPage(1);
            }}
            className="rounded-full border border-primary/25 bg-white px-4 py-2 text-sm"
          >
            {materials.map((material) => (
              <option key={material} value={material}>
                {material === "all" ? "Tất cả chất liệu" : material}
              </option>
            ))}
          </select>
          <select
            value={selectedPriceFilter}
            onChange={(event) => {
              setSelectedPriceFilter(
                event.target.value as (typeof PRICE_FILTERS)[number]["key"],
              );
              setCurrentPage(1);
            }}
            className="rounded-full border border-primary/25 bg-white px-4 py-2 text-sm"
          >
            {PRICE_FILTERS.map((filter) => (
              <option key={filter.key} value={filter.key}>
                {filter.label}
              </option>
            ))}
          </select>
          <select
            value={sortBy}
            onChange={(event) => setSortBy(event.target.value)}
            className="rounded-full border border-primary/25 bg-white px-4 py-2 text-sm"
          >
            <option value="newest">Mới nhất</option>
            <option value="price-asc">Giá thấp đến cao</option>
            <option value="price-desc">Giá cao đến thấp</option>
          </select>
        </div>

        {activeFilterChips.length > 0 ? (
          <div className="mt-3 flex flex-wrap items-center gap-2">
            {activeFilterChips.map((chip) => (
              <span
                key={chip}
                className="rounded-full border border-primary/25 bg-[#fff7ec] px-3 py-1 text-xs"
              >
                {chip}
              </span>
            ))}
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setSelectedCategory("all");
                setSelectedMaterial("all");
                setSelectedPriceFilter("all");
                setCurrentPage(1);
              }}
              className="rounded-full border border-primary/35 px-3 py-1 text-xs text-primary"
            >
              Xóa tất cả bộ lọc
            </button>
          </div>
        ) : null}
      </header>

      <div className="flex items-center justify-between text-sm text-muted-foreground">
        <p className="inline-flex items-center gap-2">
          <Grid3X3 className="size-4" />
          {filteredProducts.length} sản phẩm
        </p>
        <p className="inline-flex items-center gap-2">
          <ListFilter className="size-4" />
          Lọc theo danh mục, chất liệu, mức giá
        </p>
      </div>

      {loading ? (
        <p className="text-sm text-muted-foreground">Đang tải sản phẩm...</p>
      ) : null}

      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {paginatedProducts.map((product) => {
          const sortedByStock = [...product.variants].sort(
            (a, b) => Number(b.stock ?? 0) - Number(a.stock ?? 0),
          );
          const defaultVariant = sortedByStock[0];
          const uniqueColors = Array.from(
            new Set(product.variants.map((variant) => variant.color)),
          );

          const salePercent = getMockSalePercent(product.id);
          const rating = getMockRating(product.id);
          const reviewCount = getMockReviewCount(product.id);
          const soldCount = getMockSoldCount(product.id);
          const prices = product.variants.map((v) => Number(v.price));
          const minPrice = prices.length > 0 ? Math.min(...prices) : 0;
          const originalPrice = salePercent > 0 ? Math.round(minPrice / (1 - salePercent / 100)) : 0;

          return (
            <article
              key={product.id}
              className="group overflow-hidden rounded-3xl border border-primary/20 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1.5 hover:shadow-xl hover:shadow-primary/10"
            >
              {/* Image + Sale badge */}
              <div className="relative overflow-hidden">
                <img
                  src={
                    product.images?.[0]?.url ??
                    "https://images.unsplash.com/photo-1616486029423-aaa4789e8c9a?auto=format&fit=crop&w=1200&q=80"
                  }
                  alt={product.name}
                  className="h-56 w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                {salePercent > 0 && (
                  <span className="absolute left-3 top-3 rounded-lg bg-red-500 px-2 py-1 text-xs font-bold text-white shadow-md">
                    -{salePercent}%
                  </span>
                )}
              </div>

              <div className="space-y-2.5 p-4">
                <p className="text-xs uppercase tracking-[0.16em] text-muted-foreground">
                  {product.category?.name ?? "Nội thất gỗ"}
                </p>
                <h2 className="line-clamp-2 text-2xl font-semibold transition-colors duration-200 group-hover:text-primary">
                  {product.name}
                </h2>
                <p className="line-clamp-2 text-sm text-muted-foreground">
                  {product.description ??
                    "Thiết kế linh hoạt theo kích thước công trình và nhu cầu sử dụng."}
                </p>

                {/* Rating */}
                <StarRating rating={rating} reviewCount={reviewCount} />

                <div className="flex flex-wrap gap-1.5">
                  {uniqueColors.slice(0, 5).map((color) => (
                    <span
                      key={color}
                      className="inline-flex items-center gap-1 rounded-full border border-primary/20 px-2 py-1 text-xs"
                    >
                      <span
                        className="size-2 rounded-full border"
                        style={{ backgroundColor: getColorPreview(color) }}
                      />
                      {color}
                    </span>
                  ))}
                </div>

                {/* Price + Sale */}
                <div className="flex items-baseline gap-2">
                  <p className="text-sm font-semibold text-primary">
                    {getPriceRange(product.variants)}
                  </p>
                  {salePercent > 0 && (
                    <p className="text-xs text-muted-foreground line-through">
                      {originalPrice.toLocaleString("vi-VN")} VND
                    </p>
                  )}
                </div>

                {/* Sold count + Detail link */}
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                    <ShoppingBag className="size-3" />
                    Đã bán {formatSoldCount(soldCount)}+
                  </span>
                  <Link
                    href={`/products/${product.id}`}
                    className="rounded-full border border-primary/30 px-3 py-1.5 text-xs transition-colors duration-200 hover:bg-primary hover:text-primary-foreground"
                  >
                    Chi tiết
                  </Link>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    disabled={!defaultVariant}
                    onClick={() => {
                      if (!defaultVariant) {
                        return;
                      }

                      addItem({
                        variantId: defaultVariant.id,
                        name: product.name,
                        variantLabel: `${defaultVariant.material} - ${defaultVariant.color}`,
                        price: Number(defaultVariant.price),
                        quantity: 1,
                      });
                    }}
                    className="rounded-full bg-primary px-3 py-2 text-sm text-primary-foreground transition-colors duration-200 hover:brightness-110 disabled:opacity-50"
                  >
                    Thêm vào giỏ
                  </button>
                  <Link
                    href="/checkout"
                    className="rounded-full border border-primary/30 px-3 py-2 text-center text-sm transition-colors duration-200 hover:bg-primary/5"
                  >
                    Đặt hàng
                  </Link>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {!loading && totalPages > 1 ? (
        <div className="flex flex-wrap items-center justify-center gap-2 rounded-2xl border border-primary/20 bg-white/70 p-3">
          <button
            type="button"
            onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
            disabled={safePage === 1}
            className="rounded-full border px-3 py-1.5 text-sm disabled:opacity-50"
          >
            Trang trước
          </button>
          <p className="text-sm text-muted-foreground">
            Trang {safePage}/{totalPages}
          </p>
          <button
            type="button"
            onClick={() =>
              setCurrentPage((prev) => Math.min(totalPages, prev + 1))
            }
            disabled={safePage === totalPages}
            className="rounded-full border px-3 py-1.5 text-sm disabled:opacity-50"
          >
            Trang sau
          </button>
        </div>
      ) : null}

      {!loading && filteredProducts.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-primary/30 bg-white/70 p-6 text-center text-sm text-muted-foreground">
          Không tìm thấy sản phẩm phù hợp bộ lọc hiện tại.
        </div>
      ) : null}

      <section className="rounded-3xl border border-primary/20 bg-[#f8efe4]/95 p-6 text-center">
        <p className="text-xs uppercase tracking-[0.2em] text-primary">
          Cần tư vấn nhanh?
        </p>
        <h2 className="mt-2 text-3xl font-semibold">
          Đội ngũ kỹ thuật hỗ trợ chọn mẫu phù hợp ngân sách
        </h2>
        <p className="mx-auto mt-2 max-w-2xl text-sm text-muted-foreground">
          Gửi kích thước không gian và phong cách mong muốn, chúng tôi sẽ đề
          xuất bộ sản phẩm phù hợp trong vòng 24 giờ.
        </p>
        <div className="mt-4 flex flex-wrap justify-center gap-2">
          <Link
            href="/tu-van"
            className="rounded-full bg-primary px-4 py-2 text-sm text-primary-foreground"
          >
            Đặt lịch tư vấn
          </Link>
          <a
            href={ZALO_CHAT_URL}
            target="_blank"
            rel="noreferrer"
            className="rounded-full border border-primary/30 px-4 py-2 text-sm"
          >
            Chat Zalo ngay
          </a>
        </div>
      </section>
    </section>
  );
}
