"use client";

import { useEffect, useMemo, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useFieldArray, useForm, useWatch } from "react-hook-form";
import { z } from "zod";

const variantRowSchema = z.object({
  material: z.string().min(1, "Nhập chất liệu"),
  color: z.string().min(1, "Nhập màu sơn"),
  price: z.coerce.number().positive("Giá bán phải lớn hơn 0"),
  stock: z.coerce.number().int().min(0, "Tồn kho không được âm"),
  sku: z.string().min(3, "SKU tối thiểu 3 ký tự"),
});

const studioSchema = z.object({
  name: z.string().min(2, "Tên sản phẩm quá ngắn"),
  slug: z.string().min(2, "Slug quá ngắn"),
  categoryId: z.string().min(1, "Chọn danh mục"),
  description: z.string().optional(),
  imageUrlsText: z.string().optional(),
  seoTitle: z.string().optional(),
  seoDescription: z.string().optional(),
  variants: z.array(variantRowSchema).min(1, "Cần ít nhất một biến thể"),
});

type StudioFormInput = z.input<typeof studioSchema>;
type StudioFormValues = z.output<typeof studioSchema>;

type StudioTab = "basic" | "images" | "variants" | "seo";

interface CategoryOption {
  id: string;
  name: string;
  axis: "SPACE" | "PRODUCT_TYPE";
  parentId: string | null;
  parent?: {
    id: string;
    name: string;
  } | null;
}

const categoryAxisLabel: Record<CategoryOption["axis"], string> = {
  SPACE: "Không gian",
  PRODUCT_TYPE: "Loại sản phẩm",
};

function formatCategoryLabel(category: CategoryOption) {
  const parentPrefix = category.parentId ? "- " : "";
  return `${parentPrefix}${category.name} (${categoryAxisLabel[category.axis]})`;
}

const tabList: Array<{ key: StudioTab; label: string }> = [
  { key: "basic", label: "Thông tin cơ bản" },
  { key: "images", label: "Hình ảnh" },
  { key: "variants", label: "Biến thể & Giá" },
  { key: "seo", label: "SEO" },
];

function createEmptyVariantRow() {
  return {
    material: "",
    color: "",
    price: "",
    stock: 0,
    sku: "",
  };
}

function toSlug(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

export function AdminProductStudio() {
  const [activeTab, setActiveTab] = useState<StudioTab>("basic");
  const [categories, setCategories] = useState<CategoryOption[]>([]);
  const [loadingCategories, setLoadingCategories] = useState(true);
  const [slugTouched, setSlugTouched] = useState(false);

  const {
    control,
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<StudioFormInput, unknown, StudioFormValues>({
    resolver: zodResolver(studioSchema),
    defaultValues: {
      name: "",
      slug: "",
      categoryId: "",
      description: "",
      imageUrlsText: "",
      seoTitle: "",
      seoDescription: "",
      variants: [createEmptyVariantRow()],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: "variants",
  });

  const watchedName = useWatch({ control, name: "name" }) ?? "";
  const watchedSlug = useWatch({ control, name: "slug" }) ?? "";
  const watchedCategoryId = useWatch({ control, name: "categoryId" }) ?? "";
  const watchedImageUrlsText =
    useWatch({ control, name: "imageUrlsText" }) ?? "";
  const watchedVariants = useWatch({ control, name: "variants" });

  useEffect(() => {
    async function loadCategories() {
      try {
        const response = await fetch("/api/categories", { cache: "no-store" });
        const json = await response.json();

        if (json?.success && Array.isArray(json.data)) {
          setCategories(json.data);
        }
      } finally {
        setLoadingCategories(false);
      }
    }

    loadCategories();
  }, []);

  useEffect(() => {
    if (slugTouched) {
      return;
    }

    const generatedSlug = toSlug(watchedName);
    if (generatedSlug !== watchedSlug) {
      setValue("slug", generatedSlug, { shouldValidate: true });
    }
  }, [slugTouched, watchedName, watchedSlug, setValue]);

  const imageList = useMemo(
    () =>
      watchedImageUrlsText
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean),
    [watchedImageUrlsText],
  );

  const variantSummary = useMemo(() => {
    const variantRows = watchedVariants ?? [];
    const prices = variantRows
      .map((variant) => Number(variant.price))
      .filter((price) => Number.isFinite(price) && price > 0);

    return {
      count: variantRows.length,
      minPrice: prices.length > 0 ? Math.min(...prices) : 0,
      maxPrice: prices.length > 0 ? Math.max(...prices) : 0,
    };
  }, [watchedVariants]);

  const tabCompletion = {
    basic: Boolean(
      watchedName.trim() && watchedSlug.trim() && watchedCategoryId,
    ),
    images: imageList.length > 0,
    variants:
      (watchedVariants?.length ?? 0) > 0 &&
      watchedVariants?.every(
        (variant) =>
          variant.material?.trim() &&
          variant.color?.trim() &&
          Number(variant.price) > 0 &&
          Number.isInteger(Number(variant.stock)) &&
          Number(variant.stock) >= 0 &&
          variant.sku?.trim().length >= 3,
      ),
    seo: true,
  };

  const activeTabIndex = tabList.findIndex((tab) => tab.key === activeTab);

  function moveToPreviousTab() {
    const previous = tabList[Math.max(0, activeTabIndex - 1)];
    setActiveTab(previous.key);
  }

  function moveToNextTab() {
    const next = tabList[Math.min(tabList.length - 1, activeTabIndex + 1)];
    setActiveTab(next.key);
  }

  const onSubmit = async (values: StudioFormValues) => {
    const imageUrls = (values.imageUrlsText ?? "")
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean);

    const productResponse = await fetch("/api/products", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: values.name,
        slug: values.slug,
        categoryId: values.categoryId,
        description: values.description,
        imageUrls,
      }),
    });

    const productJson = await productResponse.json().catch(() => null);

    if (!productResponse.ok || !productJson?.data?.id) {
      alert(productJson?.message ?? "Không thể tạo sản phẩm");
      return;
    }

    for (const variant of values.variants) {
      const variantResponse = await fetch("/api/admin/variants", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId: productJson.data.id,
          material: variant.material,
          color: variant.color,
          price: variant.price,
          stock: variant.stock,
          sku: variant.sku,
        }),
      });

      if (!variantResponse.ok) {
        const variantJson = await variantResponse.json().catch(() => null);
        alert(
          variantJson?.message ??
            "Đã tạo sản phẩm nhưng có lỗi khi tạo một số biến thể",
        );
        return;
      }
    }

    reset({
      name: "",
      slug: "",
      categoryId: "",
      description: "",
      imageUrlsText: "",
      seoTitle: "",
      seoDescription: "",
      variants: [createEmptyVariantRow()],
    });
    setSlugTouched(false);
    setActiveTab("basic");
    alert("Đã tạo sản phẩm và biến thể thành công");
  };

  const slugField = register("slug");

  return (
    <section className="space-y-4 rounded-2xl border border-primary/15 bg-white p-4 md:p-5">
      <div className="space-y-1">
        <h2 className="text-2xl font-semibold">Product Tabs Studio</h2>
        <p className="text-sm text-muted-foreground">
          Tạo sản phẩm mới theo từng tab và nhập nhiều biến thể giá/tồn kho
          trong một form duy nhất.
        </p>
      </div>

      <div className="grid gap-3 rounded-2xl border border-primary/15 bg-[#fff8ef] p-3 md:grid-cols-4">
        {tabList.map((tab, index) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setActiveTab(tab.key)}
            className={`rounded-xl border px-3 py-2 text-left text-sm ${
              activeTab === tab.key
                ? "border-primary bg-primary text-primary-foreground"
                : "border-primary/20 bg-white"
            }`}
          >
            <p className="text-xs uppercase tracking-[0.14em]">
              Bước {index + 1}
            </p>
            <p className="mt-1 font-medium">{tab.label}</p>
            <p className="mt-1 text-xs opacity-80">
              {tabCompletion[tab.key] ? "Đã có dữ liệu" : "Chưa hoàn tất"}
            </p>
          </button>
        ))}
      </div>

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="grid gap-4 xl:grid-cols-[1fr_320px]"
      >
        <div className="space-y-4">
          {activeTab === "basic" ? (
            <div className="space-y-3 rounded-2xl border border-primary/15 bg-[#fff8ef] p-4">
              <div className="grid gap-3 md:grid-cols-2">
                <div className="space-y-1">
                  <label htmlFor="studio-name" className="text-sm font-medium">
                    Tên sản phẩm
                  </label>
                  <input
                    id="studio-name"
                    className="w-full rounded-lg border px-3 py-2 text-sm"
                    {...register("name")}
                  />
                  {errors.name ? (
                    <p className="text-xs text-red-600">
                      {errors.name.message}
                    </p>
                  ) : null}
                </div>
                <div className="space-y-1">
                  <label htmlFor="studio-slug" className="text-sm font-medium">
                    Slug
                  </label>
                  <input
                    id="studio-slug"
                    className="w-full rounded-lg border px-3 py-2 text-sm"
                    {...slugField}
                    onChange={(event) => {
                      setSlugTouched(true);
                      slugField.onChange(event);
                    }}
                  />
                  {errors.slug ? (
                    <p className="text-xs text-red-600">
                      {errors.slug.message}
                    </p>
                  ) : null}
                </div>
              </div>

              <div className="space-y-1">
                <label
                  htmlFor="studio-category"
                  className="text-sm font-medium"
                >
                  Danh mục
                </label>
                <select
                  id="studio-category"
                  className="w-full rounded-lg border px-3 py-2 text-sm"
                  disabled={loadingCategories}
                  {...register("categoryId")}
                >
                  <option value="">Chọn danh mục</option>
                  {categories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {formatCategoryLabel(category)}
                    </option>
                  ))}
                </select>
                {errors.categoryId ? (
                  <p className="text-xs text-red-600">
                    {errors.categoryId.message}
                  </p>
                ) : null}
              </div>

              <div className="space-y-1">
                <label
                  htmlFor="studio-description"
                  className="text-sm font-medium"
                >
                  Mô tả sản phẩm
                </label>
                <textarea
                  id="studio-description"
                  className="min-h-28 w-full rounded-lg border px-3 py-2 text-sm"
                  {...register("description")}
                />
              </div>
            </div>
          ) : null}

          {activeTab === "images" ? (
            <div className="space-y-3 rounded-2xl border border-primary/15 bg-[#fff8ef] p-4">
              <div className="space-y-1">
                <label htmlFor="studio-images" className="text-sm font-medium">
                  Danh sách URL hình ảnh (mỗi dòng 1 URL)
                </label>
                <textarea
                  id="studio-images"
                  className="min-h-36 w-full rounded-lg border px-3 py-2 text-sm"
                  placeholder="https://..."
                  {...register("imageUrlsText")}
                />
              </div>

              <div className="rounded-xl border border-dashed border-primary/30 bg-white p-3 text-sm">
                <p className="text-muted-foreground">
                  Số ảnh đã nhập: {imageList.length}
                </p>
                <div className="mt-2 flex flex-wrap gap-2 text-xs">
                  {imageList.slice(0, 6).map((url) => (
                    <span key={url} className="rounded-full border px-2 py-1">
                      {url.slice(0, 42)}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          ) : null}

          {activeTab === "variants" ? (
            <div className="space-y-3 rounded-2xl border border-primary/15 bg-[#fff8ef] p-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold">Bảng biến thể</h3>
                <button
                  type="button"
                  onClick={() => append(createEmptyVariantRow())}
                  className="rounded-full border border-primary/30 px-3 py-1.5 text-xs"
                >
                  Thêm dòng biến thể
                </button>
              </div>

              <div className="overflow-x-auto rounded-xl border bg-white">
                <table className="w-full min-w-[760px] text-left text-sm">
                  <thead className="bg-[#f6efe5]">
                    <tr>
                      <th className="px-3 py-2">Chất liệu</th>
                      <th className="px-3 py-2">Màu sơn</th>
                      <th className="px-3 py-2">Giá bán</th>
                      <th className="px-3 py-2">Tồn kho</th>
                      <th className="px-3 py-2">SKU</th>
                      <th className="px-3 py-2">Thao tác</th>
                    </tr>
                  </thead>
                  <tbody>
                    {fields.map((field, index) => (
                      <tr key={field.id} className="border-t align-top">
                        <td className="px-3 py-2">
                          <input
                            className="w-full rounded border px-2 py-1 text-sm"
                            placeholder="Gỗ sồi"
                            {...register(`variants.${index}.material`)}
                          />
                          {errors.variants?.[index]?.material ? (
                            <p className="mt-1 text-xs text-red-600">
                              {errors.variants[index]?.material?.message}
                            </p>
                          ) : null}
                        </td>
                        <td className="px-3 py-2">
                          <input
                            className="w-full rounded border px-2 py-1 text-sm"
                            placeholder="Tự nhiên"
                            {...register(`variants.${index}.color`)}
                          />
                          {errors.variants?.[index]?.color ? (
                            <p className="mt-1 text-xs text-red-600">
                              {errors.variants[index]?.color?.message}
                            </p>
                          ) : null}
                        </td>
                        <td className="px-3 py-2">
                          <input
                            type="number"
                            min={1}
                            className="w-full rounded border px-2 py-1 text-sm"
                            placeholder="5000000"
                            {...register(`variants.${index}.price`)}
                          />
                          {errors.variants?.[index]?.price ? (
                            <p className="mt-1 text-xs text-red-600">
                              {errors.variants[index]?.price?.message}
                            </p>
                          ) : null}
                        </td>
                        <td className="px-3 py-2">
                          <input
                            type="number"
                            min={0}
                            className="w-full rounded border px-2 py-1 text-sm"
                            {...register(`variants.${index}.stock`)}
                          />
                          {errors.variants?.[index]?.stock ? (
                            <p className="mt-1 text-xs text-red-600">
                              {errors.variants[index]?.stock?.message}
                            </p>
                          ) : null}
                        </td>
                        <td className="px-3 py-2">
                          <input
                            className="w-full rounded border px-2 py-1 text-sm"
                            placeholder="BAN-SOI-TN"
                            {...register(`variants.${index}.sku`)}
                          />
                          {errors.variants?.[index]?.sku ? (
                            <p className="mt-1 text-xs text-red-600">
                              {errors.variants[index]?.sku?.message}
                            </p>
                          ) : null}
                        </td>
                        <td className="px-3 py-2">
                          <button
                            type="button"
                            onClick={() => {
                              if (fields.length === 1) {
                                return;
                              }
                              remove(index);
                            }}
                            className="rounded-full border px-2 py-1 text-xs"
                          >
                            Xóa
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {errors.variants?.message ? (
                <p className="text-xs text-red-600">
                  {errors.variants.message}
                </p>
              ) : null}
            </div>
          ) : null}

          {activeTab === "seo" ? (
            <div className="space-y-3 rounded-2xl border border-primary/15 bg-[#fff8ef] p-4">
              <div className="space-y-1">
                <label htmlFor="seo-title" className="text-sm font-medium">
                  SEO title
                </label>
                <input
                  id="seo-title"
                  className="w-full rounded-lg border px-3 py-2 text-sm"
                  {...register("seoTitle")}
                />
              </div>
              <div className="space-y-1">
                <label
                  htmlFor="seo-description"
                  className="text-sm font-medium"
                >
                  SEO description
                </label>
                <textarea
                  id="seo-description"
                  className="min-h-24 w-full rounded-lg border px-3 py-2 text-sm"
                  {...register("seoDescription")}
                />
              </div>
              <p className="text-xs text-muted-foreground">
                Các trường SEO hiện phục vụ quy trình content/admin và có thể mở
                rộng API ở giai đoạn tiếp theo.
              </p>
            </div>
          ) : null}

          <div className="flex flex-wrap justify-between gap-2">
            <div className="flex gap-2">
              <button
                type="button"
                onClick={moveToPreviousTab}
                disabled={activeTabIndex === 0}
                className="rounded-full border px-4 py-2 text-sm disabled:opacity-50"
              >
                Tab trước
              </button>
              <button
                type="button"
                onClick={moveToNextTab}
                disabled={activeTabIndex === tabList.length - 1}
                className="rounded-full border px-4 py-2 text-sm disabled:opacity-50"
              >
                Tab tiếp
              </button>
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  reset({
                    name: "",
                    slug: "",
                    categoryId: "",
                    description: "",
                    imageUrlsText: "",
                    seoTitle: "",
                    seoDescription: "",
                    variants: [createEmptyVariantRow()],
                  });
                  setSlugTouched(false);
                }}
                className="rounded-full border px-4 py-2 text-sm"
              >
                Hủy
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="rounded-full bg-primary px-4 py-2 text-sm text-primary-foreground disabled:opacity-60"
              >
                {isSubmitting ? "Đang lưu..." : "Lưu sản phẩm + biến thể"}
              </button>
            </div>
          </div>
        </div>

        <aside className="space-y-3 rounded-2xl border border-primary/15 bg-white p-4">
          <h3 className="text-lg font-semibold">Tóm tắt nhanh</h3>
          <div className="space-y-2 text-sm">
            <p>
              Danh mục đã chọn:{" "}
              <span className="font-medium">
                {watchedCategoryId || "Chưa chọn"}
              </span>
            </p>
            <p>
              Số ảnh: <span className="font-medium">{imageList.length}</span>
            </p>
            <p>
              Số biến thể:{" "}
              <span className="font-medium">{variantSummary.count}</span>
            </p>
            <p>
              Khoảng giá:{" "}
              <span className="font-medium">
                {variantSummary.minPrice > 0
                  ? `${variantSummary.minPrice.toLocaleString("vi-VN")} - ${variantSummary.maxPrice.toLocaleString("vi-VN")} VND`
                  : "Chưa có"}
              </span>
            </p>
          </div>

          <div className="rounded-xl border border-dashed border-primary/30 bg-[#fff8ef] p-3 text-xs text-muted-foreground">
            Gợi ý: hoàn tất tab Biến thể trước khi lưu để tránh tạo sản phẩm
            không đầy đủ SKU.
          </div>
        </aside>
      </form>
    </section>
  );
}
