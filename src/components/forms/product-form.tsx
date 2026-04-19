"use client";

import { useEffect, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";

const optionalPositiveNumber = z.preprocess(
  (value) => (value === "" || value === null ? undefined : value),
  z.coerce.number().positive().optional(),
);

const productFormSchema = z.object({
  name: z.string().min(2, "Tên sản phẩm quá ngắn"),
  slug: z.string().min(2, "Slug quá ngắn"),
  categoryId: z.string().min(1, "Vui lòng chọn danh mục"),
  description: z.string().optional(),
  weight: optionalPositiveNumber,
  length: optionalPositiveNumber,
  width: optionalPositiveNumber,
  height: optionalPositiveNumber,
  imageUrlsText: z.string().optional(),
});

type ProductFormValues = z.infer<typeof productFormSchema>;
type ProductFormInput = z.input<typeof productFormSchema>;

interface CategoryOption {
  id: string;
  name: string;
}

export function ProductForm() {
  const [categories, setCategories] = useState<CategoryOption[]>([]);
  const [loadingCategories, setLoadingCategories] = useState(true);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ProductFormInput, unknown, ProductFormValues>({
    resolver: zodResolver(productFormSchema),
    defaultValues: {
      name: "",
      slug: "",
      categoryId: "",
      description: "",
      weight: "",
      length: "",
      width: "",
      height: "",
      imageUrlsText: "",
    },
  });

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

  const onSubmit = async (values: ProductFormValues) => {
    const imageUrls = (values.imageUrlsText ?? "")
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean);

    const response = await fetch("/api/products", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: values.name,
        slug: values.slug,
        categoryId: values.categoryId,
        description: values.description,
        weight: values.weight,
        length: values.length,
        width: values.width,
        height: values.height,
        imageUrls,
      }),
    });

    if (response.ok) {
      reset();
      alert("Tạo sản phẩm thành công");
      return;
    }

    const result = await response.json();
    alert(result.message ?? "Tạo sản phẩm thất bại");
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="space-y-4 rounded-xl border bg-card p-4"
    >
      <h2 className="text-lg font-semibold">Đăng sản phẩm mới</h2>
      <div className="space-y-1">
        <label htmlFor="name" className="text-sm font-medium">
          Tên sản phẩm
        </label>
        <input
          id="name"
          className="w-full rounded-md border px-3 py-2"
          {...register("name")}
        />
        {errors.name ? (
          <p className="text-sm text-red-600">{errors.name.message}</p>
        ) : null}
      </div>
      <div className="space-y-1">
        <label htmlFor="slug" className="text-sm font-medium">
          Slug
        </label>
        <input
          id="slug"
          className="w-full rounded-md border px-3 py-2"
          {...register("slug")}
        />
        {errors.slug ? (
          <p className="text-sm text-red-600">{errors.slug.message}</p>
        ) : null}
      </div>
      <div className="space-y-1">
        <label htmlFor="categoryId" className="text-sm font-medium">
          Danh mục
        </label>
        <select
          id="categoryId"
          className="w-full rounded-md border px-3 py-2"
          disabled={loadingCategories}
          {...register("categoryId")}
        >
          <option value="">Chọn danh mục</option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </select>
        {errors.categoryId ? (
          <p className="text-sm text-red-600">{errors.categoryId.message}</p>
        ) : null}
      </div>
      <div className="space-y-1">
        <label htmlFor="description" className="text-sm font-medium">
          Mô tả
        </label>
        <textarea
          id="description"
          className="min-h-24 w-full rounded-md border px-3 py-2"
          {...register("description")}
        />
      </div>
      <div className="grid gap-3 md:grid-cols-2">
        <div className="space-y-1">
          <label htmlFor="weight" className="text-sm font-medium">
            Khối lượng (kg)
          </label>
          <input
            id="weight"
            type="number"
            step="0.1"
            className="w-full rounded-md border px-3 py-2"
            {...register("weight")}
          />
        </div>
        <div className="space-y-1">
          <label htmlFor="length" className="text-sm font-medium">
            Dài (cm)
          </label>
          <input
            id="length"
            type="number"
            step="0.1"
            className="w-full rounded-md border px-3 py-2"
            {...register("length")}
          />
        </div>
        <div className="space-y-1">
          <label htmlFor="width" className="text-sm font-medium">
            Rộng (cm)
          </label>
          <input
            id="width"
            type="number"
            step="0.1"
            className="w-full rounded-md border px-3 py-2"
            {...register("width")}
          />
        </div>
        <div className="space-y-1">
          <label htmlFor="height" className="text-sm font-medium">
            Cao (cm)
          </label>
          <input
            id="height"
            type="number"
            step="0.1"
            className="w-full rounded-md border px-3 py-2"
            {...register("height")}
          />
        </div>
      </div>
      <div className="space-y-1">
        <label htmlFor="imageUrlsText" className="text-sm font-medium">
          Ảnh sản phẩm (mỗi dòng 1 URL)
        </label>
        <textarea
          id="imageUrlsText"
          className="min-h-24 w-full rounded-md border px-3 py-2"
          placeholder="https://..."
          {...register("imageUrlsText")}
        />
      </div>
      <Button disabled={isSubmitting} type="submit">
        {isSubmitting ? "Đang lưu..." : "Tạo sản phẩm"}
      </Button>
    </form>
  );
}
