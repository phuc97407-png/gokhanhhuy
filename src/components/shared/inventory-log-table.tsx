"use client";

import { useEffect, useState } from "react";
import {
  canUseExport,
  formatDurationFromSeconds,
  getSessionBadgeClass,
  getSessionBadgeLabel,
  getSessionBadgeTooltip,
} from "@/lib/admin-export-session";
import {
  adminApiGuardRules,
  getGuardRuleHint,
} from "@/constants/admin-api-guard";

interface InventoryLogRow {
  id: string;
  quantity: number;
  type: "IMPORT" | "EXPORT";
  note?: string | null;
  createdAt: string;
  variant: {
    id: string;
    sku: string;
    material: string;
    color: string;
    product: {
      id: string;
      name: string;
    };
  };
}

interface ProductOption {
  id: string;
  name: string;
}

interface LogMeta {
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

interface LogFilterValues {
  q: string;
  productId: string;
  type: "" | "IMPORT" | "EXPORT";
  fromDate: string;
  toDate: string;
  page: number;
  pageSize: string;
}

type CsvColumnKey =
  | "createdAt"
  | "productName"
  | "sku"
  | "material"
  | "color"
  | "type"
  | "quantity"
  | "note";

const csvColumnOptions: Array<{ key: CsvColumnKey; label: string }> = [
  { key: "createdAt", label: "Thời gian" },
  { key: "productName", label: "Sản phẩm" },
  { key: "sku", label: "SKU" },
  { key: "material", label: "Chất liệu" },
  { key: "color", label: "Màu" },
  { key: "type", label: "Loại" },
  { key: "quantity", label: "Số lượng" },
  { key: "note", label: "Ghi chú" },
];

const defaultCsvColumns: CsvColumnKey[] = [
  "createdAt",
  "productName",
  "sku",
  "material",
  "color",
  "type",
  "quantity",
  "note",
];

const csvPresets: Array<{
  key: string;
  label: string;
  columns: CsvColumnKey[];
}> = [
  {
    key: "full",
    label: "Đầy đủ",
    columns: defaultCsvColumns,
  },
  {
    key: "ops",
    label: "Kho vận",
    columns: ["createdAt", "productName", "sku", "type", "quantity", "note"],
  },
  {
    key: "compact",
    label: "Rút gọn",
    columns: ["createdAt", "sku", "type", "quantity"],
  },
];

function toDateInputValue(date: Date) {
  return date.toISOString().slice(0, 10);
}

function getDefaultDateRange() {
  const toDate = new Date();
  const fromDate = new Date(toDate);
  fromDate.setDate(toDate.getDate() - 6);

  return {
    from: toDateInputValue(fromDate),
    to: toDateInputValue(toDate),
  };
}

const DEFAULT_DATE_RANGE = getDefaultDateRange();

interface InventoryLogTableProps {
  enforceMutatingAdminApi?: boolean;
}

export function InventoryLogTable({
  enforceMutatingAdminApi = false,
}: InventoryLogTableProps) {
  const [logs, setLogs] = useState<InventoryLogRow[]>([]);
  const [products, setProducts] = useState<ProductOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [authLoading, setAuthLoading] = useState(true);
  const [authSubmitting, setAuthSubmitting] = useState(false);
  const [exportAuthorized, setExportAuthorized] = useState(false);
  const [exportAuthMessage, setExportAuthMessage] = useState<string | null>(
    null,
  );
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [adminSecretInput, setAdminSecretInput] = useState("");
  const [sessionExpiresAt, setSessionExpiresAt] = useState<string | null>(null);
  const [sessionRemainingSeconds, setSessionRemainingSeconds] = useState<
    number | null
  >(null);
  const [q, setQ] = useState("");
  const [productId, setProductId] = useState("");
  const [type, setType] = useState<"" | "IMPORT" | "EXPORT">("");
  const [fromDate, setFromDate] = useState(DEFAULT_DATE_RANGE.from);
  const [toDate, setToDate] = useState(DEFAULT_DATE_RANGE.to);
  const [page, setPage] = useState(1);
  const [pageInput, setPageInput] = useState("1");
  const [pageSize, setPageSize] = useState("20");
  const [csvColumns, setCsvColumns] =
    useState<CsvColumnKey[]>(defaultCsvColumns);
  const [meta, setMeta] = useState<LogMeta>({
    page: 1,
    pageSize: 20,
    total: 0,
    totalPages: 1,
  });

  const isSessionExpired =
    sessionRemainingSeconds !== null && sessionRemainingSeconds <= 0;
  const canExport = canUseExport(exportAuthorized, sessionRemainingSeconds);

  useEffect(() => {
    if (!exportAuthorized || sessionRemainingSeconds === null) {
      return;
    }

    const timer = setInterval(() => {
      setSessionRemainingSeconds((prev) => {
        if (prev === null) {
          return null;
        }

        return Math.max(0, prev - 1);
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [exportAuthorized, sessionRemainingSeconds]);

  async function loadLogs(override?: Partial<LogFilterValues>) {
    setRefreshing(true);

    try {
      const effectiveQ = override?.q ?? q;
      const effectiveProductId = override?.productId ?? productId;
      const effectiveType = override?.type ?? type;
      const effectiveFromDate = override?.fromDate ?? fromDate;
      const effectiveToDate = override?.toDate ?? toDate;
      const effectivePage = override?.page ?? page;
      const effectivePageSize = override?.pageSize ?? pageSize;

      const params = new URLSearchParams();
      params.set("page", String(effectivePage));
      params.set("pageSize", effectivePageSize);

      if (effectiveQ.trim()) {
        params.set("q", effectiveQ.trim());
      }

      if (effectiveProductId) {
        params.set("productId", effectiveProductId);
      }

      if (effectiveType) {
        params.set("type", effectiveType);
      }

      if (effectiveFromDate) {
        params.set("from", effectiveFromDate);
      }

      if (effectiveToDate) {
        params.set("to", effectiveToDate);
      }

      const response = await fetch(
        `/api/admin/inventory/logs?${params.toString()}`,
        {
          cache: "no-store",
        },
      );
      const json = await response.json();

      if (json?.success && Array.isArray(json.data)) {
        setLogs(json.data);
        setMeta({
          page: json?.meta?.page ?? effectivePage,
          pageSize: json?.meta?.pageSize ?? Number(effectivePageSize),
          total: json?.meta?.total ?? 0,
          totalPages: json?.meta?.totalPages ?? 1,
        });
        const resolvedPage = json?.meta?.page ?? effectivePage;
        setPage(resolvedPage);
        setPageInput(String(resolvedPage));
      } else {
        setLogs([]);
        setMeta((prev) => ({ ...prev, total: 0, totalPages: 1 }));
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }

  useEffect(() => {
    async function loadInitialData() {
      try {
        const [productsRes, logsRes, exportAuthRes] = await Promise.all([
          fetch("/api/products", { cache: "no-store" }),
          fetch(
            `/api/admin/inventory/logs?page=1&pageSize=20&from=${DEFAULT_DATE_RANGE.from}&to=${DEFAULT_DATE_RANGE.to}`,
            {
              cache: "no-store",
            },
          ),
          fetch("/api/admin/auth/export", { cache: "no-store" }),
        ]);

        const productsJson = await productsRes.json();
        const logsJson = await logsRes.json();
        const exportAuthJson = await exportAuthRes.json();

        setProducts(
          productsJson?.success && Array.isArray(productsJson.data)
            ? productsJson.data.map(
                (product: { id: string; name: string }) => ({
                  id: product.id,
                  name: product.name,
                }),
              )
            : [],
        );

        setLogs(
          logsJson?.success && Array.isArray(logsJson.data)
            ? logsJson.data
            : [],
        );
        setMeta({
          page: logsJson?.meta?.page ?? 1,
          pageSize: logsJson?.meta?.pageSize ?? 20,
          total: logsJson?.meta?.total ?? 0,
          totalPages: logsJson?.meta?.totalPages ?? 1,
        });
        const resolvedPage = logsJson?.meta?.page ?? 1;
        setPage(resolvedPage);
        setPageInput(String(resolvedPage));

        const authorized =
          exportAuthJson?.success === true &&
          exportAuthJson?.authorized === true;
        setExportAuthorized(authorized);
        setSessionExpiresAt(
          authorized && typeof exportAuthJson?.expiresAt === "string"
            ? exportAuthJson.expiresAt
            : null,
        );
        setSessionRemainingSeconds(
          authorized && typeof exportAuthJson?.expiresInSeconds === "number"
            ? exportAuthJson.expiresInSeconds
            : null,
        );
        setExportAuthMessage(
          exportAuthJson?.success === false
            ? (exportAuthJson?.message ?? "Chưa xác thực quyền export")
            : null,
        );
      } finally {
        setLoading(false);
        setAuthLoading(false);
      }
    }

    loadInitialData();
  }, []);

  async function authenticateExportAccess(secret: string) {
    const trimmedSecret = secret.trim();
    if (!trimmedSecret) {
      setExportAuthMessage("Vui lòng nhập khóa admin");
      return;
    }

    setAuthSubmitting(true);
    try {
      const response = await fetch("/api/admin/auth/export", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ secret: trimmedSecret }),
      });

      const json = await response.json().catch(() => null);

      if (!response.ok) {
        setExportAuthMessage(json?.message ?? "Xác thực admin thất bại");
        return;
      }

      setExportAuthorized(true);
      setSessionExpiresAt(
        typeof json?.expiresAt === "string" ? json.expiresAt : null,
      );
      setSessionRemainingSeconds(
        typeof json?.expiresInSeconds === "number"
          ? json.expiresInSeconds
          : null,
      );
      setExportAuthMessage(null);
      setShowAuthModal(false);
      setAdminSecretInput("");
    } finally {
      setAuthSubmitting(false);
    }
  }

  async function revokeExportAccess() {
    setAuthSubmitting(true);
    try {
      await fetch("/api/admin/auth/export", {
        method: "DELETE",
      });
      setExportAuthorized(false);
      setSessionExpiresAt(null);
      setSessionRemainingSeconds(null);
      setExportAuthMessage("Đã đăng xuất quyền export");
    } finally {
      setAuthSubmitting(false);
    }
  }

  async function exportCsv() {
    if (!canExport) {
      alert("Cần xác thực admin trước khi xuất CSV");
      return;
    }

    if (csvColumns.length === 0) {
      alert("Vui lòng chọn ít nhất một cột để xuất CSV");
      return;
    }

    setExporting(true);

    try {
      const params = new URLSearchParams();
      params.set("format", "csv");

      if (q.trim()) {
        params.set("q", q.trim());
      }
      if (productId) {
        params.set("productId", productId);
      }
      if (type) {
        params.set("type", type);
      }
      if (fromDate) {
        params.set("from", fromDate);
      }
      if (toDate) {
        params.set("to", toDate);
      }

      for (const column of csvColumns) {
        params.append("columns", column);
      }

      const response = await fetch(
        `/api/admin/inventory/logs?${params.toString()}`,
      );
      if (response.status === 403) {
        const json = await response.json().catch(() => null);
        const guardHint = getGuardRuleHint(json?.ruleId);
        setExportAuthorized(false);
        setSessionExpiresAt(null);
        setSessionRemainingSeconds(null);
        setExportAuthMessage(
          guardHint
            ? `${json?.message ?? "Không thể xuất CSV"} ${guardHint}`
            : (json?.message ??
                "Phiên xác thực export đã hết hạn, vui lòng đăng nhập lại"),
        );
        setShowAuthModal(true);
        return;
      }

      if (!response.ok) {
        const json = await response.json().catch(() => null);
        alert(json?.message ?? "Xuất CSV thất bại");
        return;
      }

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `inventory-logs-${new Date().toISOString().slice(0, 10)}.csv`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } finally {
      setExporting(false);
    }
  }

  return (
    <>
      <section className="space-y-3 rounded-xl border bg-card p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-semibold">Lịch sử nhập xuất kho</h2>
            {exportAuthorized && sessionExpiresAt ? (
              <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                <span
                  title={getSessionBadgeTooltip(sessionRemainingSeconds)}
                  className={`rounded-full border px-2 py-0.5 ${getSessionBadgeClass(sessionRemainingSeconds)}`}
                >
                  {getSessionBadgeLabel(sessionRemainingSeconds)}
                </span>
                <span>
                  Còn {formatDurationFromSeconds(sessionRemainingSeconds ?? 0)}
                </span>
                <span>
                  Hết hạn lúc{" "}
                  {new Date(sessionExpiresAt).toLocaleString("vi-VN")}
                </span>
              </div>
            ) : null}
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => loadLogs()}
              disabled={refreshing}
              className="rounded border px-3 py-2 text-xs disabled:opacity-50"
            >
              {refreshing ? "Đang tải..." : "Làm mới"}
            </button>
            {canExport ? (
              <>
                <button
                  type="button"
                  onClick={() => exportCsv()}
                  disabled={exporting}
                  className="rounded border px-3 py-2 text-xs disabled:opacity-50"
                >
                  {exporting ? "Đang xuất CSV..." : "Xuất CSV"}
                </button>
                <button
                  type="button"
                  onClick={() => revokeExportAccess()}
                  disabled={authSubmitting}
                  className="rounded border border-amber-300 px-3 py-2 text-xs text-amber-700 disabled:opacity-50"
                >
                  Đăng xuất quyền export
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setExportAuthMessage(null);
                  setShowAuthModal(true);
                }}
                disabled={authLoading || authSubmitting}
                className="rounded border border-blue-300 px-3 py-2 text-xs text-blue-700 disabled:opacity-50"
              >
                {authLoading
                  ? "Đang kiểm tra quyền..."
                  : authSubmitting
                    ? "Đang xác thực..."
                    : "Mở quyền xuất CSV"}
              </button>
            )}
          </div>
        </div>

        {!canExport ? (
          <p className="rounded border border-dashed px-3 py-2 text-xs text-muted-foreground">
            {exportAuthMessage ??
              (isSessionExpired
                ? "Phiên xác thực export đã hết hạn, vui lòng đăng nhập lại."
                : "Bạn cần xác thực admin để hiển thị tùy chọn cột và xuất CSV.")}
          </p>
        ) : null}

        <div className="grid gap-2 rounded-lg border p-3 md:grid-cols-7">
          <input
            value={q}
            onChange={(event) => setQ(event.target.value)}
            placeholder="Tìm theo SKU, sản phẩm, ghi chú"
            className="rounded border px-3 py-2 text-sm md:col-span-2"
          />
          <select
            value={productId}
            onChange={(event) => setProductId(event.target.value)}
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
            value={type}
            onChange={(event) =>
              setType(event.target.value as "" | "IMPORT" | "EXPORT")
            }
            className="rounded border px-3 py-2 text-sm"
          >
            <option value="">Tất cả loại</option>
            <option value="IMPORT">IMPORT</option>
            <option value="EXPORT">EXPORT</option>
          </select>
          <input
            type="date"
            value={fromDate}
            onChange={(event) => setFromDate(event.target.value)}
            className="rounded border px-3 py-2 text-sm"
          />
          <input
            type="date"
            value={toDate}
            onChange={(event) => setToDate(event.target.value)}
            className="rounded border px-3 py-2 text-sm"
          />
          <select
            value={pageSize}
            onChange={(event) => setPageSize(event.target.value)}
            className="rounded border px-3 py-2 text-sm"
          >
            <option value="20">20 dòng</option>
            <option value="50">50 dòng</option>
            <option value="100">100 dòng</option>
          </select>
        </div>

        <details className="rounded-lg border p-3">
          <summary className="cursor-pointer text-sm font-medium">
            Chính sách bảo vệ API admin
          </summary>
          <div className="mt-3 space-y-2 text-xs">
            <p className="text-muted-foreground">
              Bảo vệ CSV: <strong>Bật</strong> | Bảo vệ mutating API:{" "}
              <strong>{enforceMutatingAdminApi ? "Bật" : "Tắt"}</strong>
            </p>
            <div className="overflow-x-auto rounded border">
              <table className="w-full min-w-[760px] text-left text-xs">
                <thead className="bg-muted">
                  <tr>
                    <th className="px-2 py-2">Rule ID</th>
                    <th className="px-2 py-2">Mục đích</th>
                    <th className="px-2 py-2">Endpoint</th>
                    <th className="px-2 py-2">Method</th>
                    <th className="px-2 py-2">Áp dụng</th>
                  </tr>
                </thead>
                <tbody>
                  {adminApiGuardRules.map((rule) => (
                    <tr key={rule.id} className="border-t">
                      <td className="px-2 py-2 font-mono">{rule.id}</td>
                      <td className="px-2 py-2">{rule.label}</td>
                      <td className="px-2 py-2">{rule.endpoint}</td>
                      <td className="px-2 py-2">{rule.methods}</td>
                      <td className="px-2 py-2 text-muted-foreground">
                        {rule.note}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </details>

        {canExport ? (
          <>
            <div className="flex flex-wrap gap-2">
              {csvPresets.map((preset) => (
                <button
                  key={preset.key}
                  type="button"
                  onClick={() => setCsvColumns(preset.columns)}
                  className="rounded border px-2 py-1 text-xs"
                >
                  Preset: {preset.label}
                </button>
              ))}
            </div>

            <div className="space-y-2 rounded-lg border p-3">
              <p className="text-xs font-medium">Cột CSV</p>
              <div className="grid gap-2 sm:grid-cols-2 md:grid-cols-4">
                {csvColumnOptions.map((option) => {
                  const checked = csvColumns.includes(option.key);

                  return (
                    <label
                      key={option.key}
                      className="flex items-center gap-2 rounded border px-2 py-1 text-xs"
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={(event) => {
                          if (event.target.checked) {
                            setCsvColumns((prev) =>
                              prev.includes(option.key)
                                ? prev
                                : [...prev, option.key],
                            );
                            return;
                          }

                          setCsvColumns((prev) =>
                            prev.filter((column) => column !== option.key),
                          );
                        }}
                      />
                      {option.label}
                    </label>
                  );
                })}
              </div>
            </div>
          </>
        ) : null}
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => {
              setPage(1);
              setPageInput("1");
              loadLogs({ page: 1 });
            }}
            className="rounded border px-3 py-2 text-xs"
          >
            Áp dụng bộ lọc
          </button>
          <button
            type="button"
            onClick={() => {
              setQ("");
              setProductId("");
              setType("");
              setFromDate(DEFAULT_DATE_RANGE.from);
              setToDate(DEFAULT_DATE_RANGE.to);
              setPage(1);
              setPageInput("1");
              setPageSize("20");
              loadLogs({
                q: "",
                productId: "",
                type: "",
                fromDate: DEFAULT_DATE_RANGE.from,
                toDate: DEFAULT_DATE_RANGE.to,
                page: 1,
                pageSize: "20",
              });
            }}
            className="rounded border px-3 py-2 text-xs"
          >
            Xóa bộ lọc
          </button>
        </div>

        {loading ? (
          <p className="text-sm text-muted-foreground">Đang tải lịch sử...</p>
        ) : null}

        <p className="text-xs text-muted-foreground">
          Trang {meta.page}/{meta.totalPages} - Tổng bản ghi {meta.total}
        </p>

        <div className="overflow-x-auto rounded-lg border">
          <table className="w-full min-w-[840px] text-left text-sm">
            <thead className="bg-muted">
              <tr>
                <th className="px-3 py-2">Thời gian</th>
                <th className="px-3 py-2">Sản phẩm</th>
                <th className="px-3 py-2">SKU</th>
                <th className="px-3 py-2">Loại</th>
                <th className="px-3 py-2">Số lượng</th>
                <th className="px-3 py-2">Ghi chú</th>
              </tr>
            </thead>
            <tbody>
              {logs.map((log) => (
                <tr key={log.id} className="border-t">
                  <td className="px-3 py-2">
                    {new Date(log.createdAt).toLocaleString("vi-VN")}
                  </td>
                  <td className="px-3 py-2">{log.variant.product.name}</td>
                  <td className="px-3 py-2 font-medium">{log.variant.sku}</td>
                  <td className="px-3 py-2">
                    <span
                      className={
                        log.type === "IMPORT"
                          ? "rounded bg-green-100 px-2 py-1 text-xs text-green-700"
                          : "rounded bg-amber-100 px-2 py-1 text-xs text-amber-700"
                      }
                    >
                      {log.type}
                    </span>
                  </td>
                  <td className="px-3 py-2">{log.quantity}</td>
                  <td className="px-3 py-2 text-muted-foreground">
                    {log.note ?? "-"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex justify-end gap-2">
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
              loadLogs({ page: target });
            }}
            className="rounded border px-3 py-2 text-xs"
          >
            Đi đến trang
          </button>
          <button
            type="button"
            onClick={() => {
              const prev = Math.max(1, meta.page - 1);
              setPage(prev);
              setPageInput(String(prev));
              loadLogs({ page: prev });
            }}
            disabled={meta.page <= 1}
            className="rounded border px-3 py-2 text-xs disabled:opacity-50"
          >
            Trang trước
          </button>
          <button
            type="button"
            onClick={() => {
              const next = Math.min(meta.totalPages, meta.page + 1);
              setPage(next);
              setPageInput(String(next));
              loadLogs({ page: next });
            }}
            disabled={meta.page >= meta.totalPages}
            className="rounded border px-3 py-2 text-xs disabled:opacity-50"
          >
            Trang sau
          </button>
        </div>
      </section>

      {showAuthModal ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <button
            type="button"
            onClick={() => {
              if (authSubmitting) {
                return;
              }
              setShowAuthModal(false);
            }}
            className="absolute inset-0 bg-black/40"
            aria-label="Đóng modal xác thực"
          />
          <form
            onSubmit={(event) => {
              event.preventDefault();
              authenticateExportAccess(adminSecretInput);
            }}
            className="relative z-10 w-full max-w-md space-y-3 rounded-xl border bg-card p-4 shadow-xl"
          >
            <h3 className="text-base font-semibold">
              Xác thực quyền export CSV
            </h3>
            <p className="text-xs text-muted-foreground">
              Nhập khóa admin để mở quyền xuất CSV cho phiên hiện tại.
            </p>
            <input
              type="password"
              value={adminSecretInput}
              onChange={(event) => setAdminSecretInput(event.target.value)}
              placeholder="Nhập khóa admin"
              className="w-full rounded border px-3 py-2 text-sm"
              autoFocus
            />
            {exportAuthMessage ? (
              <p className="text-xs text-red-600">{exportAuthMessage}</p>
            ) : null}
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  if (authSubmitting) {
                    return;
                  }
                  setShowAuthModal(false);
                }}
                className="rounded border px-3 py-2 text-xs"
              >
                Hủy
              </button>
              <button
                type="submit"
                disabled={
                  authSubmitting || adminSecretInput.trim().length === 0
                }
                className="rounded border border-blue-300 px-3 py-2 text-xs text-blue-700 disabled:opacity-50"
              >
                {authSubmitting ? "Đang xác thực..." : "Xác thực"}
              </button>
            </div>
          </form>
        </div>
      ) : null}
    </>
  );
}
