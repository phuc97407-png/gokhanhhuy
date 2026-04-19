"use client";

import { useEffect, useState } from "react";

interface ProductRow {
  id: string;
  name: string;
  slug: string;
  category?: { name: string };
  variants: Array<{
    id: string;
    stock: number;
  }>;
}

interface VariantRow {
  id: string;
  sku: string;
  stock: number;
  material: string;
  color: string;
  price: number | string;
  product: {
    id: string;
    name: string;
  };
}

interface VariantListMeta {
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

interface VariantEditDraft {
  sku: string;
  material: string;
  color: string;
  price: string;
  stock: string;
}

export function ProductInventoryOverview() {
  const [products, setProducts] = useState<ProductRow[]>([]);
  const [variants, setVariants] = useState<VariantRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [query, setQuery] = useState("");
  const [selectedProductId, setSelectedProductId] = useState("");
  const [page, setPage] = useState(1);
  const [pageInput, setPageInput] = useState("1");
  const [pageSize, setPageSize] = useState("20");
  const [meta, setMeta] = useState<VariantListMeta>({
    page: 1,
    pageSize: 20,
    total: 0,
    totalPages: 1,
  });
  const [editingVariantId, setEditingVariantId] = useState<string | null>(null);
  const [savingVariantId, setSavingVariantId] = useState<string | null>(null);
  const [draft, setDraft] = useState<VariantEditDraft | null>(null);

  async function loadVariants(options?: {
    query?: string;
    productId?: string;
    page?: number;
    pageSize?: string;
    showRefreshing?: boolean;
  }) {
    const effectiveQuery = options?.query ?? query;
    const effectiveProductId = options?.productId ?? selectedProductId;
    const effectivePage = options?.page ?? page;
    const effectivePageSize = options?.pageSize ?? pageSize;

    if (options?.showRefreshing !== false) {
      setRefreshing(true);
    }

    try {
      const params = new URLSearchParams();
      params.set("page", String(effectivePage));
      params.set("pageSize", effectivePageSize);

      if (effectiveQuery.trim()) {
        params.set("q", effectiveQuery.trim());
      }

      if (effectiveProductId) {
        params.set("productId", effectiveProductId);
      }

      const variantsRes = await fetch(
        `/api/admin/variants?${params.toString()}`,
        {
          cache: "no-store",
        },
      );
      const variantsJson = await variantsRes.json();

      setVariants(
        variantsJson?.success && Array.isArray(variantsJson.data)
          ? variantsJson.data
          : [],
      );

      setMeta({
        page: variantsJson?.meta?.page ?? effectivePage,
        pageSize: variantsJson?.meta?.pageSize ?? Number(effectivePageSize),
        total: variantsJson?.meta?.total ?? 0,
        totalPages: variantsJson?.meta?.totalPages ?? 1,
      });

      const resolvedPage = variantsJson?.meta?.page ?? effectivePage;
      setPage(resolvedPage);
      setPageInput(String(resolvedPage));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }

  function startEditVariant(variant: VariantRow) {
    setEditingVariantId(variant.id);
    setDraft({
      sku: variant.sku,
      material: variant.material,
      color: variant.color,
      price: String(Number(variant.price)),
      stock: String(variant.stock),
    });
  }

  function cancelEditVariant() {
    setEditingVariantId(null);
    setDraft(null);
  }

  async function saveEditVariant(variant: VariantRow) {
    if (!draft) {
      return;
    }

    const payload = {
      sku: draft.sku.trim(),
      material: draft.material.trim(),
      color: draft.color.trim(),
      price: Number(draft.price),
      stock: Number(draft.stock),
    };

    if (!payload.sku || !payload.material || !payload.color) {
      alert("SKU, chất liệu và màu sắc không được để trống");
      return;
    }

    if (
      !Number.isFinite(payload.price) ||
      payload.price <= 0 ||
      !Number.isInteger(payload.stock) ||
      payload.stock < 0
    ) {
      alert("Giá hoặc tồn kho không hợp lệ");
      return;
    }

    setSavingVariantId(variant.id);

    try {
      const response = await fetch(`/api/admin/variants/${variant.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const json = await response.json();
        alert(json.message ?? "Không thể cập nhật biến thể");
        return;
      }

      await loadVariants();
      cancelEditVariant();
    } finally {
      setSavingVariantId(null);
    }
  }

  async function removeVariant(variant: VariantRow) {
    const confirmed = window.confirm(
      `Bạn chắc chắn muốn xóa SKU ${variant.sku}?`,
    );
    if (!confirmed) {
      return;
    }

    const response = await fetch(`/api/admin/variants/${variant.id}`, {
      method: "DELETE",
    });

    if (!response.ok) {
      const json = await response.json();
      alert(json.message ?? "Không thể xóa biến thể");
      return;
    }

    await loadVariants();
  }

  useEffect(() => {
    async function loadInitialData() {
      try {
        const [productsRes, variantsRes] = await Promise.all([
          fetch("/api/products", { cache: "no-store" }),
          fetch("/api/admin/variants?page=1&pageSize=20", {
            cache: "no-store",
          }),
        ]);

        const productsJson = await productsRes.json();
        const variantsJson = await variantsRes.json();

        setProducts(
          productsJson?.success && Array.isArray(productsJson.data)
            ? productsJson.data
            : [],
        );
        setVariants(
          variantsJson?.success && Array.isArray(variantsJson.data)
            ? variantsJson.data
            : [],
        );
        setMeta({
          page: variantsJson?.meta?.page ?? 1,
          pageSize: variantsJson?.meta?.pageSize ?? 20,
          total: variantsJson?.meta?.total ?? 0,
          totalPages: variantsJson?.meta?.totalPages ?? 1,
        });
        const resolvedPage = variantsJson?.meta?.page ?? 1;
        setPage(resolvedPage);
        setPageInput(String(resolvedPage));
      } finally {
        setLoading(false);
      }
    }

    loadInitialData();
  }, []);

  const currentPageStock = variants.reduce((sum, item) => sum + item.stock, 0);

  return (
    <section className="space-y-4 rounded-xl border bg-card p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-lg font-semibold">
            Tổng quan sản phẩm và tồn kho
          </h2>
          <p className="text-sm text-muted-foreground">
            Sản phẩm: {products.length} | Biến thể (tổng): {meta.total} | Tồn
            hiển thị: {currentPageStock}
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            loadVariants();
          }}
          className="rounded-md border px-3 py-2 text-sm"
          disabled={refreshing}
        >
          {refreshing ? "Đang cập nhật..." : "Làm mới"}
        </button>
      </div>

      {loading ? (
        <p className="text-sm text-muted-foreground">Đang tải dữ liệu...</p>
      ) : null}

      <div className="grid gap-2 rounded-lg border p-3 md:grid-cols-5">
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Tìm SKU, chất liệu, màu, tên sản phẩm"
          className="rounded border px-3 py-2 text-sm md:col-span-2"
        />
        <select
          value={selectedProductId}
          onChange={(event) => setSelectedProductId(event.target.value)}
          className="rounded border px-3 py-2 text-sm"
        >
          <option value="">Tất cả sản phẩm</option>
          {products.map((product) => (
            <option key={product.id} value={product.id}>
              {product.name}
            </option>
          ))}
        </select>
        <select
          value={pageSize}
          onChange={(event) => setPageSize(event.target.value)}
          className="rounded border px-3 py-2 text-sm"
        >
          <option value="10">10 dòng</option>
          <option value="20">20 dòng</option>
          <option value="50">50 dòng</option>
        </select>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => {
              setPage(1);
              setPageInput("1");
              loadVariants({
                page: 1,
              });
            }}
            className="rounded border px-3 py-2 text-xs"
          >
            Áp dụng
          </button>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setSelectedProductId("");
              setPage(1);
              setPageInput("1");
              setPageSize("20");
              loadVariants({
                query: "",
                productId: "",
                page: 1,
                pageSize: "20",
              });
            }}
            className="rounded border px-3 py-2 text-xs"
          >
            Xóa lọc
          </button>
        </div>
      </div>

      <div className="space-y-4">
        <div className="overflow-x-auto rounded-lg border">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="bg-muted">
              <tr>
                <th className="px-3 py-2">Sản phẩm</th>
                <th className="px-3 py-2">Danh mục</th>
                <th className="px-3 py-2">Slug</th>
                <th className="px-3 py-2">Số biến thể</th>
              </tr>
            </thead>
            <tbody>
              {products.map((product) => (
                <tr key={product.id} className="border-t">
                  <td className="px-3 py-2 font-medium">{product.name}</td>
                  <td className="px-3 py-2">{product.category?.name ?? "-"}</td>
                  <td className="px-3 py-2">{product.slug}</td>
                  <td className="px-3 py-2">{product.variants.length}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="overflow-x-auto rounded-lg border">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="bg-muted">
              <tr>
                <th className="px-3 py-2">SKU</th>
                <th className="px-3 py-2">Sản phẩm</th>
                <th className="px-3 py-2">Chất liệu - Màu</th>
                <th className="px-3 py-2">Giá</th>
                <th className="px-3 py-2">Tồn kho</th>
                <th className="px-3 py-2">Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {variants.map((variant) => (
                <tr key={variant.id} className="border-t">
                  <td className="px-3 py-2 font-medium">{variant.sku}</td>
                  <td className="px-3 py-2">{variant.product.name}</td>
                  <td className="px-3 py-2">
                    {variant.material} - {variant.color}
                  </td>
                  <td className="px-3 py-2">
                    {Number(variant.price).toLocaleString("vi-VN")} VND
                  </td>
                  <td className="px-3 py-2">{variant.stock}</td>
                  <td className="px-3 py-2">
                    {editingVariantId === variant.id && draft ? (
                      <div className="space-y-2">
                        <div className="grid gap-2 md:grid-cols-2">
                          <input
                            value={draft.sku}
                            onChange={(event) =>
                              setDraft((prev) =>
                                prev
                                  ? {
                                      ...prev,
                                      sku: event.target.value,
                                    }
                                  : prev,
                              )
                            }
                            className="w-full rounded border px-2 py-1 text-xs"
                            placeholder="SKU"
                          />
                          <input
                            value={draft.material}
                            onChange={(event) =>
                              setDraft((prev) =>
                                prev
                                  ? {
                                      ...prev,
                                      material: event.target.value,
                                    }
                                  : prev,
                              )
                            }
                            className="w-full rounded border px-2 py-1 text-xs"
                            placeholder="Chất liệu"
                          />
                          <input
                            value={draft.color}
                            onChange={(event) =>
                              setDraft((prev) =>
                                prev
                                  ? {
                                      ...prev,
                                      color: event.target.value,
                                    }
                                  : prev,
                              )
                            }
                            className="w-full rounded border px-2 py-1 text-xs"
                            placeholder="Màu"
                          />
                          <input
                            type="number"
                            value={draft.price}
                            onChange={(event) =>
                              setDraft((prev) =>
                                prev
                                  ? {
                                      ...prev,
                                      price: event.target.value,
                                    }
                                  : prev,
                              )
                            }
                            className="w-full rounded border px-2 py-1 text-xs"
                            placeholder="Giá"
                          />
                          <input
                            type="number"
                            value={draft.stock}
                            onChange={(event) =>
                              setDraft((prev) =>
                                prev
                                  ? {
                                      ...prev,
                                      stock: event.target.value,
                                    }
                                  : prev,
                              )
                            }
                            className="w-full rounded border px-2 py-1 text-xs"
                            placeholder="Tồn"
                          />
                        </div>
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => saveEditVariant(variant)}
                            disabled={savingVariantId === variant.id}
                            className="rounded border border-green-200 px-2 py-1 text-xs text-green-700 disabled:opacity-50"
                          >
                            {savingVariantId === variant.id
                              ? "Đang lưu..."
                              : "Lưu"}
                          </button>
                          <button
                            type="button"
                            onClick={cancelEditVariant}
                            className="rounded border px-2 py-1 text-xs"
                          >
                            Hủy
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => startEditVariant(variant)}
                          className="rounded border px-2 py-1 text-xs"
                        >
                          Chỉnh sửa
                        </button>
                        <button
                          type="button"
                          onClick={() => removeVariant(variant)}
                          className="rounded border border-red-200 px-2 py-1 text-xs text-red-700"
                        >
                          Xóa
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="flex items-center justify-between rounded-lg border px-3 py-2 text-sm">
        <p>
          Trang {meta.page}/{meta.totalPages} - Tổng bản ghi {meta.total}
        </p>
        <div className="flex items-center gap-2">
          <input
            type="number"
            min={1}
            max={meta.totalPages}
            value={pageInput}
            onChange={(event) => setPageInput(event.target.value)}
            className="w-20 rounded border px-2 py-1 text-xs"
          />
          <button
            type="button"
            onClick={() => {
              const parsed = Number(pageInput);
              if (!Number.isInteger(parsed)) {
                alert("Số trang không hợp lệ");
                return;
              }

              const target = Math.min(meta.totalPages, Math.max(1, parsed));
              setPage(target);
              setPageInput(String(target));
              loadVariants({ page: target });
            }}
            className="rounded border px-3 py-1 text-xs"
          >
            Đi đến trang
          </button>
          <button
            type="button"
            onClick={() => {
              const prev = Math.max(1, meta.page - 1);
              setPage(prev);
              setPageInput(String(prev));
              loadVariants({ page: prev });
            }}
            disabled={meta.page <= 1}
            className="rounded border px-3 py-1 text-xs disabled:opacity-50"
          >
            Trang trước
          </button>
          <button
            type="button"
            onClick={() => {
              const next = Math.min(meta.totalPages, meta.page + 1);
              setPage(next);
              setPageInput(String(next));
              loadVariants({ page: next });
            }}
            disabled={meta.page >= meta.totalPages}
            className="rounded border px-3 py-1 text-xs disabled:opacity-50"
          >
            Trang sau
          </button>
        </div>
      </div>
    </section>
  );
}
