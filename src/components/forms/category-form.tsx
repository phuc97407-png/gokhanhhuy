"use client";

import { useEffect, useMemo, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";

const categoryFormSchema = z.object({
  name: z.string().min(2, "Tên danh mục tối thiểu 2 ký tự"),
  slug: z.string().min(2, "Slug tối thiểu 2 ký tự"),
  description: z.string().optional(),
  axis: z.enum(["SPACE", "PRODUCT_TYPE"]),
  parentId: z.preprocess((value) => {
    if (value === "" || value === null || value === undefined) {
      return undefined;
    }

    return value;
  }, z.string().min(1).optional()),
  sortOrder: z.coerce.number().int().min(0).default(0),
});

type CategoryFormInput = z.input<typeof categoryFormSchema>;
type CategoryFormValues = z.output<typeof categoryFormSchema>;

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

const AXIS_LABELS: Record<CategoryOption["axis"], string> = {
  SPACE: "Theo không gian",
  PRODUCT_TYPE: "Theo loại sản phẩm",
};

export function CategoryForm() {
  const [categories, setCategories] = useState<CategoryOption[]>([]);
  const [loadingCategories, setLoadingCategories] = useState(true);

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<CategoryFormInput, unknown, CategoryFormValues>({
    resolver: zodResolver(categoryFormSchema),
    defaultValues: {
      name: "",
      slug: "",
      description: "",
      axis: "PRODUCT_TYPE",
      parentId: "",
      sortOrder: 0,
    },
  });

  const selectedAxis = watch("axis");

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

    void loadCategories();
  }, []);

  const parentOptions = useMemo(
    () => categories.filter((category) => category.axis === selectedAxis),
    [categories, selectedAxis],
  );

  const onSubmit = async (values: CategoryFormValues) => {
    const response = await fetch("/api/categories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    });

    if (response.ok) {
      reset({
        name: "",
        slug: "",
        description: "",
        axis: values.axis,
        parentId: "",
        sortOrder: 0,
      });

      setLoadingCategories(true);
      try {
        const reloadResponse = await fetch("/api/categories", {
          cache: "no-store",
        });
        const reloadJson = await reloadResponse.json();
        if (reloadJson?.success && Array.isArray(reloadJson.data)) {
          setCategories(reloadJson.data);
        }
      } finally {
        setLoadingCategories(false);
      }

      alert("Tạo danh mục thành công");
      return;
    }

    const result = await response.json();
    alert(result.message ?? "Tạo danh mục thất bại");
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="space-y-3 rounded-xl border bg-card p-4"
    >
      <h2 className="text-lg font-semibold">Tạo danh mục</h2>
      <div className="space-y-1">
        <label htmlFor="axis" className="text-sm font-medium">
          Trục danh mục
        </label>
        <select
          id="axis"
          className="w-full rounded-md border px-3 py-2"
          {...register("axis")}
        >
          <option value="PRODUCT_TYPE">Theo loại sản phẩm</option>
          <option value="SPACE">Theo không gian</option>
        </select>
      </div>
      <div className="space-y-1">
        <label htmlFor="name" className="text-sm font-medium">
          Tên danh mục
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
        <label htmlFor="description" className="text-sm font-medium">
          Mô tả
        </label>
        <textarea
          id="description"
          className="min-h-20 w-full rounded-md border px-3 py-2"
          {...register("description")}
        />
      </div>
      <div className="space-y-1">
        <label htmlFor="parentId" className="text-sm font-medium">
          Danh mục cha (không bắt buộc)
        </label>
        <select
          id="parentId"
          className="w-full rounded-md border px-3 py-2"
          disabled={loadingCategories}
          {...register("parentId")}
        >
          <option value="">Danh mục gốc</option>
          {parentOptions.map((category) => (
            <option key={category.id} value={category.id}>
              {category.parentId ? "- " : ""}
              {category.name} ({AXIS_LABELS[category.axis]})
            </option>
          ))}
        </select>
        {errors.parentId ? (
          <p className="text-sm text-red-600">{errors.parentId.message}</p>
        ) : null}
      </div>
      <div className="space-y-1">
        <label htmlFor="sortOrder" className="text-sm font-medium">
          Thứ tự hiển thị
        </label>
        <input
          id="sortOrder"
          type="number"
          min={0}
          className="w-full rounded-md border px-3 py-2"
          {...register("sortOrder")}
        />
        {errors.sortOrder ? (
          <p className="text-sm text-red-600">{errors.sortOrder.message}</p>
        ) : null}
      </div>
      <Button type="submit" disabled={isSubmitting}>
        {isSubmitting ? "Đang tạo..." : "Tạo danh mục"}
      </Button>
    </form>
  );
}
