"use client";

/* eslint-disable @next/next/no-img-element */

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { ArrowRight, ChevronLeft, ChevronRight, Star, ShoppingBag } from "lucide-react";
import { APP_NAME, ZALO_CHAT_URL } from "@/constants/app";
import { projectShowcase } from "@/constants/projects";
import {
  APPEARANCE_STORAGE_KEYS,
  defaultHomeBanners,
  type HomeBannerSlide,
} from "@/constants/appearance";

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
  }>;
}

const categoryBlocks = [
  {
    name: "Tủ hot bán chạy",
    query: "tu",
    image:
      "https://images.unsplash.com/photo-1616486029423-aaa4789e8c9a?auto=format&fit=crop&w=1000&q=80",
  },
  {
    name: "Bàn ghế bán chạy",
    query: "ban-ghe",
    image:
      "https://images.unsplash.com/photo-1617104551722-3b2d513664ef?auto=format&fit=crop&w=1000&q=80",
  },
  {
    name: "Bình gỗ bán chạy",
    query: "binh-go",
    image:
      "https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=1000&q=80",
  },
  {
    name: "Nội thất phòng khách",
    query: "phong-khach",
    image:
      "https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=1000&q=80",
  },
];

const fallbackFeaturedProducts: ProductApiItem[] = [
  {
    id: "fallback-tu-1",
    name: "Tủ trưng bày gỗ gõ đỏ",
    description:
      "Mẫu tủ hot cho phòng khách với tone nâu ấm và kính cường lực.",
    category: { name: "Tu ke" },
    images: [
      {
        id: "fallback-tu-1-img",
        url: "https://images.unsplash.com/photo-1616486029423-aaa4789e8c9a?auto=format&fit=crop&w=1200&q=80",
      },
    ],
    variants: [
      {
        id: "fallback-tu-1-variant",
        price: 15900000,
        material: "Go go do",
        color: "Nau am",
      },
    ],
  },
  {
    id: "fallback-ban-1",
    name: "Ban ghe go soi 6 cho",
    description: "Bo ban ghe ban chay cho nha pho va can ho cao cap.",
    category: { name: "Ban ghe" },
    images: [
      {
        id: "fallback-ban-1-img",
        url: "https://images.unsplash.com/photo-1617104551722-3b2d513664ef?auto=format&fit=crop&w=1200&q=80",
      },
    ],
    variants: [
      {
        id: "fallback-ban-1-variant",
        price: 12900000,
        material: "Go soi",
        color: "Natural",
      },
    ],
  },
  {
    id: "fallback-binh-1",
    name: "Binh go trang tri cao",
    description: "Binh go trang tri phong khach, de ban tiep tan va ke TV.",
    category: { name: "Binh go" },
    images: [
      {
        id: "fallback-binh-1-img",
        url: "https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=1200&q=80",
      },
    ],
    variants: [
      {
        id: "fallback-binh-1-variant",
        price: 1890000,
        material: "Go huong",
        color: "Canh gian",
      },
    ],
  },
];

const hotCategoryConfigs = [
  { key: "tu", title: "Tủ hot sản phẩm bán chạy", keyword: "tu" },
  { key: "ban-ghe", title: "Bàn ghế bán chạy", keyword: "ban" },
  { key: "binh-go", title: "Bình gỗ bán chạy", keyword: "binh" },
] as const;

function normalizeText(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

const trustHighlights = [
  { label: "Năm kinh nghiệm", value: "15+" },
  { label: "Dự án hoàn thiện", value: "1.200+" },
  { label: "Tỷ lệ khách quay lại", value: "82%" },
  { label: "Bảo hành kết cấu", value: "36 tháng" },
];



const testimonials = [
  {
    customer: "Anh Minh - Quận 2",
    quote:
      "Đội ngũ làm việc kỹ, cập nhật tiến độ mỗi ngày. Sản phẩm giao thực tế còn đẹp hơn bản phối cảnh.",
  },
  {
    customer: "Chị Phương - Bình Thạnh",
    quote:
      "Tư vấn rất có tâm, chỉnh kích thước theo nhà thực tế nên lắp vào khít và cực kỳ chắc chắn.",
  },
  {
    customer: "Anh Khoa - Đà Nẵng",
    quote:
      "Mình đánh giá cao phần hậu mãi, xử lý bảo dưỡng nhanh và hỗ trợ nhiệt tình sau bàn giao.",
  },
];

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
  // ~60% sản phẩm có sale
  if (h % 10 < 4) return 0;
  return 10 + (h % 41); // 10-50%
}

function getMockRating(id: string) {
  const h = simpleHash(id + "rating");
  return +(4 + (h % 11) / 10).toFixed(1); // 4.0 - 5.0
}

function getMockReviewCount(id: string) {
  const h = simpleHash(id + "review");
  return 20 + (h % 480); // 20 - 499
}

function getMockSoldCount(id: string) {
  const h = simpleHash(id + "sold");
  return 50 + (h % 1951); // 50 - 2000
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

function getPriceRange(product: ProductApiItem) {
  if (!product.variants.length) {
    return "Liên hệ";
  }

  const prices = product.variants.map((variant) => Number(variant.price));
  const min = Math.min(...prices);
  const max = Math.max(...prices);

  if (min === max) {
    return `${min.toLocaleString("vi-VN")} VND`;
  }

  return `${min.toLocaleString("vi-VN")} - ${max.toLocaleString("vi-VN")} VND`;
}

function getInitialHeroSlides(): HomeBannerSlide[] {
  if (typeof window === "undefined") {
    return defaultHomeBanners;
  }

  const savedBanners = window.localStorage.getItem(
    APPEARANCE_STORAGE_KEYS.homeBanners,
  );

  if (!savedBanners) {
    return defaultHomeBanners;
  }

  try {
    const parsed = JSON.parse(savedBanners) as Array<{
      id?: string;
      title: string;
      subtitle?: string;
      imageUrl: string;
    }>;

    if (!Array.isArray(parsed) || parsed.length === 0) {
      return defaultHomeBanners;
    }

    const mapped = parsed
      .filter((item) => Boolean(item.title) && Boolean(item.imageUrl))
      .map((item, index) => ({
        id: item.id ?? `banner-${index}`,
        title: item.title,
        subtitle: item.subtitle ?? "Showroom gỗ cao cấp",
        imageUrl: item.imageUrl,
      }));

    return mapped.length > 0 ? mapped : defaultHomeBanners;
  } catch {
    return defaultHomeBanners;
  }
}

export default function ShopHomePage() {
  const [activeSlide, setActiveSlide] = useState(0);
  const [heroSlides] = useState<HomeBannerSlide[]>(getInitialHeroSlides);
  const [products, setProducts] = useState<ProductApiItem[]>([]);
  const [loadingProducts, setLoadingProducts] = useState(true);

  const safeSlides = heroSlides.length > 0 ? heroSlides : defaultHomeBanners;

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % safeSlides.length);
    }, 5000);

    return () => clearInterval(timer);
  }, [safeSlides.length]);

  useEffect(() => {
    async function fetchProducts() {
      try {
        const response = await fetch("/api/products", { cache: "no-store" });
        const json = await response.json();

        if (json?.success && Array.isArray(json.data) && json.data.length > 0) {
          setProducts(json.data);
          return;
        }

        setProducts(fallbackFeaturedProducts);
      } catch {
        setProducts(fallbackFeaturedProducts);
      } finally {
        setLoadingProducts(false);
      }
    }

    fetchProducts();
  }, []);

  const featuredProducts = useMemo(
    () =>
      (products.length > 0 ? products : fallbackFeaturedProducts).slice(0, 6),
    [products],
  );

  const hotCollections = useMemo(() => {
    const source = products.length > 0 ? products : fallbackFeaturedProducts;

    return hotCategoryConfigs.map((config) => {
      const items = source
        .filter((product) =>
          normalizeText(product.category?.name ?? "").includes(config.keyword),
        )
        .slice(0, 3);

      return {
        ...config,
        items,
      };
    });
  }, [products]);

  return (
    <section className="space-y-10 pb-8">
      <section className="relative overflow-hidden rounded-[2rem] border border-primary/20 bg-black/80 text-white shadow-xl">
        {safeSlides.map((slide, index) => (
          <div
            key={slide.id}
            className={`absolute inset-0 transition-opacity duration-700 ${
              activeSlide === index ? "opacity-100" : "opacity-0"
            }`}
          >
            <img
              src={slide.imageUrl}
              alt={slide.title}
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/45 to-black/20" />
          </div>
        ))}

        <div className="relative z-10 grid min-h-[460px] content-between p-6 md:p-10 lg:grid-cols-[1fr_auto]">
          <div className="max-w-2xl space-y-5 py-2">
            <p className="inline-flex rounded-full border border-white/40 bg-white/10 px-3 py-1 text-xs uppercase tracking-[0.2em]">
              Xưởng gỗ cao cấp từ 2011
            </p>
            <div>
              <p className="text-sm uppercase tracking-[0.18em] text-white/80">
                {safeSlides[activeSlide].subtitle}
              </p>
              <h1 className="mt-2 text-4xl font-semibold leading-tight text-white md:text-6xl">
                {safeSlides[activeSlide].title}
              </h1>
            </div>
            <p className="max-w-xl text-sm text-white/85 md:text-base">
              Gói sản phẩm được gia công theo chất liệu gỗ tuyển chọn, hoàn
              thiện bởi đội thợ kinh nghiệm và bảo hành rõ ràng.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/products"
                className="inline-flex items-center gap-2 rounded-full bg-[#d9b07e] px-5 py-2.5 text-sm font-medium text-[#3b2517]"
              >
                Khám phá showroom
                <ArrowRight className="size-4" />
              </Link>
              <Link
                href="/tu-van"
                className="rounded-full border border-white/50 px-5 py-2.5 text-sm"
              >
                Tư vấn và đặt lịch
              </Link>
            </div>
          </div>

          <div className="mt-8 flex items-end justify-end gap-2 lg:mt-0">
            <button
              type="button"
              onClick={() =>
                setActiveSlide(
                  (prev) => (prev - 1 + safeSlides.length) % safeSlides.length,
                )
              }
              className="rounded-full border border-white/40 bg-black/30 p-2"
              aria-label="Slide trước"
            >
              <ChevronLeft className="size-4" />
            </button>
            <button
              type="button"
              onClick={() =>
                setActiveSlide((prev) => (prev + 1) % safeSlides.length)
              }
              className="rounded-full border border-white/40 bg-black/30 p-2"
              aria-label="Slide sau"
            >
              <ChevronRight className="size-4" />
            </button>
          </div>
        </div>
      </section>

      <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {trustHighlights.map((item) => (
          <article
            key={item.label}
            className="rounded-2xl border border-primary/20 bg-white/85 p-4 shadow-sm"
          >
            <p className="text-xs uppercase tracking-[0.15em] text-muted-foreground">
              {item.label}
            </p>
            <p className="mt-1 text-3xl font-semibold text-primary">
              {item.value}
            </p>
          </article>
        ))}
      </section>

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-3xl font-semibold">Danh mục nổi bật</h2>
          <Link href="/products" className="text-sm font-medium text-primary">
            Xem tất cả
          </Link>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {categoryBlocks.map((category) => (
            <Link
              key={category.name}
              href={`/products?category=${category.query}`}
              className="group relative overflow-hidden rounded-2xl border border-primary/15"
            >
              <img
                src={category.image}
                alt={category.name}
                className="h-44 w-full object-cover transition duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
              <p className="absolute bottom-3 left-3 text-lg font-semibold text-white">
                {category.name}
              </p>
            </Link>
          ))}
        </div>
      </section>

      <section className="space-y-4 rounded-3xl border border-primary/15 bg-white/85 p-5 shadow-sm md:p-6">
        <div className="flex items-center justify-between">
          <h2 className="text-3xl font-semibold">Sản phẩm mới và bán chạy</h2>
          <Link href="/products" className="text-sm font-medium text-primary">
            Đến danh sách sản phẩm
          </Link>
        </div>
        {loadingProducts ? (
          <p className="text-sm text-muted-foreground">
            Đang cập nhật showroom...
          </p>
        ) : null}
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {featuredProducts.map((product) => {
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
                className="group overflow-hidden rounded-2xl border border-primary/15 bg-white transition-all duration-300 hover:-translate-y-1.5 hover:shadow-xl hover:shadow-primary/10"
              >
                {/* Image + Sale badge */}
                <div className="relative overflow-hidden">
                  <img
                    src={
                      product.images?.[0]?.url ??
                      "https://images.unsplash.com/photo-1618221118493-9cfa1a1c00da?auto=format&fit=crop&w=1200&q=80"
                    }
                    alt={product.name}
                    className="h-52 w-full object-cover transition-transform duration-500 group-hover:scale-105"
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
                  <h3 className="line-clamp-2 text-xl font-semibold transition-colors duration-200 group-hover:text-primary">
                    {product.name}
                  </h3>
                  <p className="line-clamp-2 text-sm text-muted-foreground">
                    {product.description ??
                      "Thiết kế theo yêu cầu, hoàn thiện bởi đội ngũ thợ tay nghề cao."}
                  </p>

                  {/* Rating */}
                  <StarRating rating={rating} reviewCount={reviewCount} />

                  {/* Price + Sale */}
                  <div className="flex items-baseline gap-2">
                    <p className="text-sm font-semibold text-primary">
                      {getPriceRange(product)}
                    </p>
                    {salePercent > 0 && (
                      <p className="text-xs text-muted-foreground line-through">
                        {originalPrice.toLocaleString("vi-VN")} VND
                      </p>
                    )}
                  </div>

                  {/* Sold count + CTA */}
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                      <ShoppingBag className="size-3" />
                      Đã bán {formatSoldCount(soldCount)}+
                    </span>
                    <Link
                      href={`/products/${product.id}`}
                      className="rounded-full border border-primary/30 px-3 py-1.5 text-xs transition-colors duration-200 hover:bg-primary hover:text-primary-foreground"
                    >
                      Xem chi tiết
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
        {!loadingProducts && featuredProducts.length === 0 ? (
          <p className="rounded-xl border border-dashed border-primary/30 bg-[#fff8ef] p-4 text-sm text-muted-foreground">
            Chưa có sản phẩm để hiển thị. Vui lòng thêm sản phẩm trong trang
            quản trị hoặc chạy seed dữ liệu.
          </p>
        ) : null}
      </section>

      <section className="space-y-4 rounded-3xl border border-primary/15 bg-white/90 p-5 md:p-6">
        <div className="flex items-center justify-between">
          <h2 className="text-3xl font-semibold">
            Nhóm sản phẩm hot theo category
          </h2>
          <Link href="/products" className="text-sm font-medium text-primary">
            Mở toàn bộ sản phẩm
          </Link>
        </div>

        <div className="grid gap-4 lg:grid-cols-3">
          {hotCollections.map((group) => (
            <article
              key={group.key}
              className="space-y-3 rounded-2xl border border-primary/15 bg-[#fff8ef] p-4"
            >
              <h3 className="text-lg font-semibold">{group.title}</h3>
              {group.items.length > 0 ? (
                <div className="space-y-2">
                  {group.items.map((item) => (
                    <Link
                      key={item.id}
                      href={`/products/${item.id}`}
                      className="flex items-start justify-between rounded-xl border border-primary/20 bg-white px-3 py-2 text-sm"
                    >
                      <span className="pr-3">{item.name}</span>
                      <span className="whitespace-nowrap font-semibold text-primary">
                        {getPriceRange(item)}
                      </span>
                    </Link>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">
                  Chưa có sản phẩm thuộc nhóm này.
                </p>
              )}
            </article>
          ))}
        </div>
      </section>

      <section className="space-y-4 rounded-3xl border border-primary/15 bg-white/90 p-5 md:p-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-primary">
              Dự án thực tế
            </p>
            <h2 className="text-3xl font-semibold">
              Những công trình đã bàn giao
            </h2>
          </div>
          <Link
            href="/tu-van"
            className="rounded-full border border-primary/30 px-4 py-2 text-sm"
          >
            Nhận đề xuất cho công trình của bạn
          </Link>
        </div>
        <div className="grid gap-4 lg:grid-cols-3">
          {projectShowcase.map((project) => (
            <Link
              key={project.id}
              href={`/projects/${project.id}`}
              className="group overflow-hidden rounded-2xl border border-primary/20 bg-white transition-all duration-300 hover:-translate-y-1.5 hover:shadow-xl hover:shadow-primary/10"
            >
              <div className="relative overflow-hidden">
                <img
                  src={project.image}
                  alt={project.title}
                  className="h-44 w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <span className="absolute bottom-3 right-3 rounded-full bg-black/40 px-3 py-1 text-xs text-white opacity-0 backdrop-blur-sm transition-opacity duration-300 group-hover:opacity-100">
                  Xem chi tiết →
                </span>
              </div>
              <div className="space-y-2 p-4">
                <p className="text-xs uppercase tracking-[0.16em] text-muted-foreground">
                  {project.location}
                </p>
                <h3 className="text-xl font-semibold transition-colors duration-200 group-hover:text-primary">{project.title}</h3>
                <p className="text-sm text-muted-foreground">
                  {project.summary}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="grid gap-6 rounded-3xl border border-primary/20 bg-[#f6ecdf] p-6 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="space-y-4">
          <p className="text-xs uppercase tracking-[0.2em] text-primary">
            Đánh giá khách hàng
          </p>
          <h2 className="text-3xl font-semibold">
            Niềm tin đến từ trải nghiệm thực tế
          </h2>
          <div className="space-y-3">
            {testimonials.map((testimonial) => (
              <article
                key={testimonial.customer}
                className="rounded-2xl border border-primary/15 bg-white/80 p-4"
              >
                <p className="text-sm font-semibold">{testimonial.customer}</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  “{testimonial.quote}”
                </p>
              </article>
            ))}
          </div>
        </div>

        <div className="space-y-4 rounded-2xl border border-primary/20 bg-white/80 p-5">
          <p className="text-xs uppercase tracking-[0.18em] text-primary">
            Tư vấn nhanh
          </p>
          <h3 className="text-2xl font-semibold">
            Đặt lịch khảo sát và nhận báo giá trong 24h
          </h3>
          <p className="text-sm text-muted-foreground">
            Đội ngũ kỹ thuật sẽ trao đổi nhu cầu, đo đạc thực tế và đề xuất
            phương án chất liệu phù hợp ngân sách của bạn.
          </p>
          <div className="flex flex-wrap gap-2">
            <Link
              href="/tu-van"
              className="rounded-full bg-primary px-4 py-2 text-sm text-primary-foreground"
            >
              Đặt lịch ngay
            </Link>
            <a
              href={ZALO_CHAT_URL}
              target="_blank"
              rel="noreferrer"
              className="rounded-full border border-primary/30 px-4 py-2 text-sm"
            >
              Chat Zalo
            </a>
          </div>
        </div>
      </section>

      <section className="grid gap-6 rounded-3xl border border-primary/20 bg-[#f8efe4]/95 p-6 md:grid-cols-2">
        <div className="space-y-4">
          <p className="text-xs uppercase tracking-[0.2em] text-primary">
            Về chúng tôi
          </p>
          <h2 className="text-3xl font-semibold">
            Xử lý vân gỗ bằng kỹ thuật và kinh nghiệm
          </h2>
          <p className="text-sm leading-relaxed text-muted-foreground">
            {APP_NAME} là xưởng gia công nội thất gỗ tự nhiên, thực hiện từ khâu
            chọn gỗ, sấy gỗ, tạo phôi đến sơn phủ và lắp đặt. Mỗi sản phẩm đều
            có bản vẽ, thông số, bảo hành và lịch sử kiểm tra chất lượng.
          </p>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          {[
            "Chọn gỗ đúng tiêu chuẩn, truy xuất nguồn gốc rõ ràng",
            "Sấy gỗ theo quy trình ổn định để hạn chế cong vênh",
            "Gia công CNC kết hợp thủ công cho từng chi tiết",
            "Nghiệm thu 2 lớp trước khi giao và lắp đặt",
          ].map((item) => (
            <div
              key={item}
              className="rounded-xl border border-primary/20 bg-white/85 p-3 text-sm"
            >
              {item}
            </div>
          ))}
        </div>
      </section>
    </section>
  );
}
