"use client";

/* eslint-disable @next/next/no-img-element */

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { CheckCircle2, ShieldCheck, Truck } from "lucide-react";
import { ZALO_CHAT_URL } from "@/constants/app";
import { useCartStore } from "@/store/cart-store";

interface ProductApiItem {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
  weight?: number | null;
  length?: number | null;
  width?: number | null;
  height?: number | null;
  category?: { id: string; name: string };
  images?: Array<{ id: string; url: string }>;
  variants: Array<{
    id: string;
    price: number | string;
    material: string;
    color: string;
    stock: number;
    sku: string;
  }>;
}

type ProductTab = "description" | "specs" | "reviews";

const deliveryTimeline = [
  {
    title: "Xác nhận nhu cầu",
    detail: "Kỹ thuật viên tư vấn kích thước, màu sơn và chất liệu phù hợp.",
  },
  {
    title: "Gia công tại xưởng",
    detail: "Sản xuất theo bản vẽ đã duyệt và cập nhật tiến độ thường xuyên.",
  },
  {
    title: "Vận chuyển - lắp đặt",
    detail: "Bàn giao tại nhà, căn chỉnh hoàn thiện trước khi nghiệm thu.",
  },
];

const policyItems = [
  {
    title: "Bảo hành kết cấu",
    content:
      "Bảo hành từ 24-36 tháng tùy dòng sản phẩm, hỗ trợ xử lý cong vênh và lỗi kỹ thuật theo điều kiện chính sách.",
  },
  {
    title: "Chính sách đổi màu sơn",
    content:
      "Khách hàng được duyệt mẫu màu trước sản xuất hàng loạt và hỗ trợ chỉnh tone trong phạm vi kỹ thuật cho phép.",
  },
  {
    title: "Hướng dẫn bảo quản",
    content:
      "Tránh ánh nắng trực tiếp, vệ sinh bằng khăn mềm và dung dịch chuyên dụng để giữ độ bền lớp hoàn thiện.",
  },
];

const fallbackProduct: ProductApiItem = {
  id: "demo-product",
  name: "Bàn ăn gỗ sồi 6 ghế",
  slug: "ban-an-go-soi-6-ghe",
  description:
    "Bàn ăn gỗ sồi nguyên tấm, thiết kế cạnh bo tròn, phủ sơn PU 5 lớp để giữ vân gỗ đẹp và dễ vệ sinh.",
  length: 160,
  width: 80,
  height: 75,
  weight: 55,
  category: { id: "demo-cat", name: "Nội thất phòng ăn" },
  images: [
    {
      id: "demo-img-1",
      url: "https://images.unsplash.com/photo-1617104551722-3b2d513664ef?auto=format&fit=crop&w=1600&q=80",
    },
    {
      id: "demo-img-2",
      url: "https://images.unsplash.com/photo-1519710164239-da123dc03ef4?auto=format&fit=crop&w=1600&q=80",
    },
    {
      id: "demo-img-3",
      url: "https://images.unsplash.com/photo-1616593969747-4797dc75033e?auto=format&fit=crop&w=1600&q=80",
    },
  ],
  variants: [
    {
      id: "demo-v1",
      price: 12900000,
      material: "Gỗ sồi",
      color: "Tự nhiên",
      stock: 6,
      sku: "BAN-SOI-TN",
    },
    {
      id: "demo-v2",
      price: 14900000,
      material: "Gỗ hương",
      color: "Cánh gián",
      stock: 2,
      sku: "BAN-HUONG-CG",
    },
    {
      id: "demo-v3",
      price: 13900000,
      material: "Gỗ xoan đào",
      color: "Nâu ấm",
      stock: 0,
      sku: "BAN-XOAN-NA",
    },
  ],
};

function getColorPreview(color: string) {
  const normalized = color
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();

  if (normalized.includes("tu nhien") || normalized.includes("natural")) {
    return "#cfa370";
  }
  if (normalized.includes("nau") || normalized.includes("walnut")) {
    return "#6e4b35";
  }
  if (normalized.includes("canh gian") || normalized.includes("do")) {
    return "#6a2f26";
  }
  if (normalized.includes("den") || normalized.includes("black")) {
    return "#2b2622";
  }
  if (normalized.includes("kem") || normalized.includes("trang")) {
    return "#ece2d4";
  }

  return "#9f7a55";
}

export function ProductDetailClient({ productId }: { productId: string }) {
  const [product, setProduct] = useState<ProductApiItem | null>(null);
  const [relatedProducts, setRelatedProducts] = useState<ProductApiItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [selectedMaterial, setSelectedMaterial] = useState("");
  const [selectedColor, setSelectedColor] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState<ProductTab>("description");
  const addItem = useCartStore((state) => state.addItem);

  useEffect(() => {
    async function fetchProductDetail() {
      setLoading(true);
      try {
        const response = await fetch("/api/products", { cache: "no-store" });
        const json = await response.json();

        if (!json?.success || !Array.isArray(json.data)) {
          setProduct(fallbackProduct);
          setRelatedProducts([fallbackProduct]);
          return;
        }

        const found = json.data.find(
          (item: { id: string }) => item.id === productId,
        );
        const currentProduct = found ?? fallbackProduct;
        setProduct(currentProduct);
        setRelatedProducts(
          json.data
            .filter((item: ProductApiItem) => item.id !== currentProduct.id)
            .slice(0, 3),
        );
      } catch {
        setProduct(fallbackProduct);
        setRelatedProducts([fallbackProduct]);
      } finally {
        setLoading(false);
      }
    }

    fetchProductDetail();
  }, [productId]);

  const effectiveMaterial =
    selectedMaterial || product?.variants[0]?.material || "";

  const materials = useMemo(() => {
    if (!product) {
      return [];
    }

    return Array.from(
      new Set(product.variants.map((variant) => variant.material)),
    );
  }, [product]);

  const colorsForMaterial = useMemo(() => {
    if (!product || !effectiveMaterial) {
      return [];
    }

    return Array.from(
      new Set(
        product.variants
          .filter((variant) => variant.material === effectiveMaterial)
          .map((variant) => variant.color),
      ),
    );
  }, [effectiveMaterial, product]);

  const effectiveColor =
    selectedColor && colorsForMaterial.includes(selectedColor)
      ? selectedColor
      : (colorsForMaterial[0] ?? "");

  const selectedVariant = useMemo(() => {
    if (!product) {
      return null;
    }

    return (
      product.variants.find(
        (variant) =>
          variant.material === effectiveMaterial &&
          variant.color === effectiveColor,
      ) ??
      product.variants[0] ??
      null
    );
  }, [effectiveColor, effectiveMaterial, product]);

  if (loading || !product) {
    return (
      <section className="rounded-2xl border bg-white/80 p-6 text-sm text-muted-foreground">
        Đang tải thông tin sản phẩm...
      </section>
    );
  }

  const imageList = product.images?.length
    ? product.images
    : (fallbackProduct.images ?? []);
  const selectedImage =
    imageList[Math.min(selectedImageIndex, imageList.length - 1)]?.url ??
    fallbackProduct.images?.[0]?.url;
  const variantPrice = selectedVariant ? Number(selectedVariant.price) : 0;
  const inStock = selectedVariant ? selectedVariant.stock > 0 : false;

  return (
    <section className="space-y-8 pb-8">
      <div className="rounded-2xl border border-primary/20 bg-white/85 px-4 py-3 text-sm text-muted-foreground">
        <Link href="/">Trang chủ</Link> / <Link href="/products">Sản phẩm</Link>{" "}
        /<span className="text-foreground"> {product.name}</span>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="space-y-4">
          <div className="group overflow-hidden rounded-3xl border border-primary/20 bg-white">
            <img
              src={selectedImage}
              alt={product.name}
              className="h-[420px] w-full object-cover transition duration-500 group-hover:scale-110"
            />
          </div>
          <div className="grid grid-cols-4 gap-3 sm:grid-cols-5">
            {imageList.map((image, index) => (
              <button
                key={image.id}
                type="button"
                onClick={() => setSelectedImageIndex(index)}
                className={`overflow-hidden rounded-xl border ${
                  selectedImageIndex === index
                    ? "border-primary shadow-sm"
                    : "border-primary/20"
                }`}
              >
                <img
                  src={image.url}
                  alt={`${product.name} ${index + 1}`}
                  className="h-20 w-full object-cover"
                />
              </button>
            ))}
          </div>
          <p className="text-xs text-muted-foreground">
            Di chuột vào ảnh để phóng to và xem rõ vân gỗ, tông màu sơn và cắt
            cạnh.
          </p>
        </div>

        <div className="space-y-5 rounded-3xl border border-primary/20 bg-white p-5">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-primary">
              {product.category?.name ?? "Nội thất gỗ"}
            </p>
            <h1 className="mt-1 text-4xl font-semibold">{product.name}</h1>
            <p className="mt-2 text-sm text-muted-foreground">
              {product.description}
            </p>
          </div>

          <div className="rounded-2xl border border-primary/20 bg-[#fff8ef] p-4">
            <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">
              Giá theo biến thể
            </p>
            <p className="mt-1 text-3xl font-semibold text-primary">
              {variantPrice.toLocaleString("vi-VN")} VND
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              SKU: {selectedVariant?.sku ?? "Đang cập nhật"}
            </p>
          </div>

          <div className="space-y-2">
            <p className="text-sm font-medium">Loại gỗ</p>
            <div className="flex flex-wrap gap-2">
              {materials.map((material) => (
                <button
                  key={material}
                  type="button"
                  onClick={() => {
                    setSelectedMaterial(material);
                    setSelectedColor("");
                  }}
                  className={`rounded-full border px-3 py-1.5 text-sm ${
                    effectiveMaterial === material
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-primary/30"
                  }`}
                >
                  {material}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-sm font-medium">Màu sơn</p>
            <div className="flex flex-wrap gap-2">
              {colorsForMaterial.map((color) => (
                <button
                  key={color}
                  type="button"
                  onClick={() => setSelectedColor(color)}
                  className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm ${
                    effectiveColor === color
                      ? "border-primary bg-primary/10"
                      : "border-primary/25"
                  }`}
                >
                  <span
                    className="size-3 rounded-full border"
                    style={{ backgroundColor: getColorPreview(color) }}
                  />
                  {color}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-3 rounded-2xl border border-primary/20 p-3 text-sm">
            <label htmlFor="quantity" className="font-medium">
              Số lượng
            </label>
            <input
              id="quantity"
              type="number"
              min={1}
              max={Math.max(1, selectedVariant?.stock ?? 1)}
              value={quantity}
              onChange={(event) =>
                setQuantity(Math.max(1, Number(event.target.value) || 1))
              }
              className="w-20 rounded-md border px-2 py-1"
            />
            <span
              className={`rounded-full px-2 py-1 text-xs ${
                inStock
                  ? "bg-emerald-100 text-emerald-700"
                  : "bg-red-100 text-red-700"
              }`}
            >
              {inStock ? `Còn ${selectedVariant?.stock} sản phẩm` : "Hết hàng"}
            </span>
          </div>

          <div className="grid gap-2 sm:grid-cols-2">
            <button
              type="button"
              disabled={!selectedVariant || !inStock}
              onClick={() => {
                if (!selectedVariant) {
                  return;
                }

                addItem({
                  variantId: selectedVariant.id,
                  name: product.name,
                  variantLabel: `${selectedVariant.material} - ${selectedVariant.color}`,
                  price: Number(selectedVariant.price),
                  quantity,
                });
              }}
              className="rounded-full bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground disabled:opacity-50"
            >
              Thêm vào giỏ hàng
            </button>
            <a
              href={ZALO_CHAT_URL}
              target="_blank"
              rel="noreferrer"
              className="rounded-full border border-primary/30 px-4 py-2.5 text-center text-sm font-medium"
            >
              Chat Zalo tư vấn ngay
            </a>
          </div>

          <div className="grid gap-2 text-xs text-muted-foreground sm:grid-cols-3">
            <p className="inline-flex items-center gap-1 rounded-lg border px-2 py-1.5">
              <ShieldCheck className="size-3.5" />
              Bảo hành kết cấu
            </p>
            <p className="inline-flex items-center gap-1 rounded-lg border px-2 py-1.5">
              <Truck className="size-3.5" />
              Hỗ trợ vận chuyển
            </p>
            <p className="inline-flex items-center gap-1 rounded-lg border px-2 py-1.5">
              <CheckCircle2 className="size-3.5" />
              Hoàn thiện theo mẫu
            </p>
          </div>
        </div>
      </div>

      <section className="grid gap-4 lg:grid-cols-3">
        {deliveryTimeline.map((step) => (
          <article
            key={step.title}
            className="rounded-2xl border border-primary/20 bg-white p-4"
          >
            <p className="text-sm font-semibold text-primary">{step.title}</p>
            <p className="mt-1 text-sm text-muted-foreground">{step.detail}</p>
          </article>
        ))}
      </section>

      <section className="rounded-3xl border border-primary/20 bg-white p-5">
        <div className="flex flex-wrap gap-2 border-b border-primary/15 pb-3">
          <button
            type="button"
            onClick={() => setActiveTab("description")}
            className={`rounded-full px-4 py-1.5 text-sm ${
              activeTab === "description"
                ? "bg-primary text-primary-foreground"
                : "border border-primary/30"
            }`}
          >
            Mô tả chi tiết
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("specs")}
            className={`rounded-full px-4 py-1.5 text-sm ${
              activeTab === "specs"
                ? "bg-primary text-primary-foreground"
                : "border border-primary/30"
            }`}
          >
            Thông số kỹ thuật
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("reviews")}
            className={`rounded-full px-4 py-1.5 text-sm ${
              activeTab === "reviews"
                ? "bg-primary text-primary-foreground"
                : "border border-primary/30"
            }`}
          >
            Đánh giá khách hàng
          </button>
        </div>

        {activeTab === "description" ? (
          <div className="pt-4 text-sm leading-relaxed text-muted-foreground">
            {product.description ??
              "Sản phẩm được gia công theo yêu cầu, tối ưu kết cấu và thẩm mỹ cho từng không gian."}
          </div>
        ) : null}

        {activeTab === "specs" ? (
          <div className="grid gap-3 pt-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl border border-primary/20 bg-[#fff8ef] p-3">
              <p className="text-xs uppercase tracking-[0.14em] text-muted-foreground">
                Dài
              </p>
              <p className="mt-1 text-xl font-semibold">
                {product.length ?? "-"} cm
              </p>
            </div>
            <div className="rounded-xl border border-primary/20 bg-[#fff8ef] p-3">
              <p className="text-xs uppercase tracking-[0.14em] text-muted-foreground">
                Rộng
              </p>
              <p className="mt-1 text-xl font-semibold">
                {product.width ?? "-"} cm
              </p>
            </div>
            <div className="rounded-xl border border-primary/20 bg-[#fff8ef] p-3">
              <p className="text-xs uppercase tracking-[0.14em] text-muted-foreground">
                Cao
              </p>
              <p className="mt-1 text-xl font-semibold">
                {product.height ?? "-"} cm
              </p>
            </div>
            <div className="rounded-xl border border-primary/20 bg-[#fff8ef] p-3">
              <p className="text-xs uppercase tracking-[0.14em] text-muted-foreground">
                Khối lượng
              </p>
              <p className="mt-1 text-xl font-semibold">
                {product.weight ?? "-"} kg
              </p>
            </div>
          </div>
        ) : null}

        {activeTab === "reviews" ? (
          <div className="space-y-3 pt-4 text-sm">
            {[
              {
                name: "Anh Khoa - Quận 7",
                content:
                  "Vân gỗ đẹp, đúng màu yêu cầu. Đội lắp đặt đến đúng giờ và hoàn thiện gọn gàng.",
              },
              {
                name: "Chị Trâm - Đà Nẵng",
                content:
                  "Được tư vấn kỹ về kích thước và màu sơn. Sản phẩm thực tế chắc chắn hơn mong đợi.",
              },
            ].map((review) => (
              <article
                key={review.name}
                className="rounded-xl border border-primary/20 bg-[#fff8ef] p-3"
              >
                <p className="font-medium">{review.name}</p>
                <p className="mt-1 text-muted-foreground">{review.content}</p>
              </article>
            ))}
          </div>
        ) : null}

        <div className="mt-4 space-y-2 border-t border-primary/15 pt-4">
          <p className="text-sm font-semibold">Chính sách đi kèm</p>
          {policyItems.map((policy) => (
            <details
              key={policy.title}
              className="rounded-xl border border-primary/20 bg-[#fff8ef] px-3 py-2"
            >
              <summary className="cursor-pointer text-sm font-medium">
                {policy.title}
              </summary>
              <p className="mt-2 text-sm text-muted-foreground">
                {policy.content}
              </p>
            </details>
          ))}
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-3xl font-semibold">Sản phẩm liên quan</h2>
          <Link href="/products" className="text-sm font-medium text-primary">
            Xem thêm sản phẩm
          </Link>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {relatedProducts.slice(0, 3).map((item) => (
            <article
              key={item.id}
              className="overflow-hidden rounded-2xl border border-primary/20 bg-white"
            >
              <img
                src={
                  item.images?.[0]?.url ??
                  "https://images.unsplash.com/photo-1616486029423-aaa4789e8c9a?auto=format&fit=crop&w=1200&q=80"
                }
                alt={item.name}
                className="h-44 w-full object-cover"
              />
              <div className="space-y-2 p-4">
                <p className="text-xs uppercase tracking-[0.16em] text-muted-foreground">
                  {item.category?.name ?? "Nội thất gỗ"}
                </p>
                <h3 className="line-clamp-2 text-xl font-semibold">
                  {item.name}
                </h3>
                <Link
                  href={`/products/${item.id}`}
                  className="inline-flex rounded-full border border-primary/30 px-3 py-1.5 text-xs"
                >
                  Xem chi tiết
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>
    </section>
  );
}
