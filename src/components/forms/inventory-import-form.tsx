"use client";

import { useEffect, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";

const inventoryFormSchema = z.object({
  variantId: z.string().min(1, "Vui lòng chọn biến thể"),
  quantity: z.coerce.number().int().positive("Số lượng phải lớn hơn 0"),
  note: z.string().optional(),
});

type InventoryFormInput = z.input<typeof inventoryFormSchema>;
type InventoryFormValues = z.output<typeof inventoryFormSchema>;

interface VariantOption {
  id: string;
  sku: string;
  stock: number;
  material: string;
  color: string;
  product: {
    name: string;
  };
}

export function InventoryImportForm() {
  const [variants, setVariants] = useState<VariantOption[]>([]);
  const [loadingVariants, setLoadingVariants] = useState(true);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<InventoryFormInput, unknown, InventoryFormValues>({
    resolver: zodResolver(inventoryFormSchema),
  });

  useEffect(() => {
    async function loadVariants() {
      try {
        const response = await fetch(
          "/api/admin/variants?all=true&pageSize=200",
          {
            cache: "no-store",
          },
        );
        const json = await response.json();

        if (json?.success && Array.isArray(json.data)) {
          setVariants(json.data);
        }
      } finally {
        setLoadingVariants(false);
      }
    }

    loadVariants();
  }, []);

  const onSubmit = async (values: InventoryFormValues) => {
    const response = await fetch("/api/admin/inventory/import", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    });

    if (response.ok) {
      reset({ variantId: "", quantity: 1, note: "" });
      alert("Nhập kho thành công");
      return;
    }

    const json = await response.json();
    alert(json.message ?? "Nhập kho thất bại");
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="space-y-3 rounded-xl border bg-card p-4"
    >
      <h2 className="text-lg font-semibold">Nhập kho biến thể</h2>
      <div className="space-y-1">
        <label htmlFor="variantId" className="text-sm font-medium">
          Biến thể
        </label>
        <select
          id="variantId"
          className="w-full rounded-md border px-3 py-2"
          {...register("variantId")}
          disabled={loadingVariants}
        >
          <option value="">Chọn biến thể</option>
          {variants.map((variant) => (
            <option key={variant.id} value={variant.id}>
              {variant.product.name} | {variant.material} - {variant.color} |
              SKU: {variant.sku} | Tồn: {variant.stock}
            </option>
          ))}
        </select>
        {errors.variantId ? (
          <p className="text-sm text-red-600">{errors.variantId.message}</p>
        ) : null}
      </div>
      <div className="space-y-1">
        <label htmlFor="quantity" className="text-sm font-medium">
          Số lượng nhập
        </label>
        <input
          id="quantity"
          type="number"
          min={1}
          className="w-full rounded-md border px-3 py-2"
          {...register("quantity")}
        />
        {errors.quantity ? (
          <p className="text-sm text-red-600">{errors.quantity.message}</p>
        ) : null}
      </div>
      <div className="space-y-1">
        <label htmlFor="note" className="text-sm font-medium">
          Ghi chú
        </label>
        <textarea
          id="note"
          className="min-h-20 w-full rounded-md border px-3 py-2"
          {...register("note")}
        />
      </div>
      <Button type="submit" disabled={isSubmitting || loadingVariants}>
        {isSubmitting ? "Đang lưu..." : "Xác nhận nhập kho"}
      </Button>
    </form>
  );
}
