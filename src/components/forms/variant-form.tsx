"use client";

import { useEffect, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";

const variantFormSchema = z.object({
  productId: z.string().min(1, "Vui lòng chọn sản phẩm"),
  color: z.string().min(1, "Vui lòng nhập màu sắc"),
  material: z.string().min(1, "Vui lòng nhập chất liệu"),
  price: z.coerce.number().positive("Giá bán phải lớn hơn 0"),
  stock: z.coerce.number().int().min(0, "Tồn kho không được âm"),
  sku: z.string().min(3, "SKU tối thiểu 3 ký tự"),
});

type VariantFormInput = z.input<typeof variantFormSchema>;
type VariantFormValues = z.output<typeof variantFormSchema>;

interface ProductOption {
  id: string;
  name: string;
}

export function VariantForm() {
  const [products, setProducts] = useState<ProductOption[]>([]);
  const [loadingProducts, setLoadingProducts] = useState(true);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<VariantFormInput, unknown, VariantFormValues>({
    resolver: zodResolver(variantFormSchema),
    defaultValues: {
      productId: "",
      color: "",
      material: "",
      price: "",
      stock: 0,
      sku: "",
    },
  });

  useEffect(() => {
    async function loadProducts() {
      try {
        const response = await fetch("/api/products", { cache: "no-store" });
        const json = await response.json();

        if (json?.success && Array.isArray(json.data)) {
          setProducts(
            json.data.map((product: { id: string; name: string }) => ({
              id: product.id,
              name: product.name,
            })),
          );
        }
      } finally {
        setLoadingProducts(false);
      }
    }

    loadProducts();
  }, []);

  const onSubmit = async (values: VariantFormValues) => {
    const response = await fetch("/api/admin/variants", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    });

    if (response.ok) {
      reset({
        productId: "",
        color: "",
        material: "",
        price: "",
        stock: 0,
        sku: "",
      });
      alert("Tạo biến thể thành công");
      return;
    }

    const json = await response.json();
    alert(json.message ?? "Tạo biến thể thất bại");
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="space-y-3 rounded-xl border bg-card p-4"
    >
      <h2 className="text-lg font-semibold">Tạo biến thể sản phẩm</h2>
      <div className="space-y-1">
        <label htmlFor="productId" className="text-sm font-medium">
          Sản phẩm
        </label>
        <select
          id="productId"
          className="w-full rounded-md border px-3 py-2"
          disabled={loadingProducts}
          {...register("productId")}
        >
          <option value="">Chọn sản phẩm</option>
          {products.map((product) => (
            <option key={product.id} value={product.id}>
              {product.name}
            </option>
          ))}
        </select>
        {errors.productId ? (
          <p className="text-sm text-red-600">{errors.productId.message}</p>
        ) : null}
      </div>
      <div className="grid gap-3 md:grid-cols-2">
        <div className="space-y-1">
          <label htmlFor="material" className="text-sm font-medium">
            Chất liệu
          </label>
          <input
            id="material"
            className="w-full rounded-md border px-3 py-2"
            {...register("material")}
          />
          {errors.material ? (
            <p className="text-sm text-red-600">{errors.material.message}</p>
          ) : null}
        </div>
        <div className="space-y-1">
          <label htmlFor="color" className="text-sm font-medium">
            Màu sắc
          </label>
          <input
            id="color"
            className="w-full rounded-md border px-3 py-2"
            {...register("color")}
          />
          {errors.color ? (
            <p className="text-sm text-red-600">{errors.color.message}</p>
          ) : null}
        </div>
      </div>
      <div className="grid gap-3 md:grid-cols-2">
        <div className="space-y-1">
          <label htmlFor="price" className="text-sm font-medium">
            Giá bán
          </label>
          <input
            id="price"
            type="number"
            min={1}
            className="w-full rounded-md border px-3 py-2"
            {...register("price")}
          />
          {errors.price ? (
            <p className="text-sm text-red-600">{errors.price.message}</p>
          ) : null}
        </div>
        <div className="space-y-1">
          <label htmlFor="stock" className="text-sm font-medium">
            Tồn kho ban đầu
          </label>
          <input
            id="stock"
            type="number"
            min={0}
            className="w-full rounded-md border px-3 py-2"
            {...register("stock")}
          />
          {errors.stock ? (
            <p className="text-sm text-red-600">{errors.stock.message}</p>
          ) : null}
        </div>
      </div>
      <div className="space-y-1">
        <label htmlFor="sku" className="text-sm font-medium">
          SKU
        </label>
        <input
          id="sku"
          className="w-full rounded-md border px-3 py-2"
          {...register("sku")}
        />
        {errors.sku ? (
          <p className="text-sm text-red-600">{errors.sku.message}</p>
        ) : null}
      </div>
      <Button type="submit" disabled={isSubmitting || loadingProducts}>
        {isSubmitting ? "Đang tạo..." : "Tạo biến thể"}
      </Button>
    </form>
  );
}
