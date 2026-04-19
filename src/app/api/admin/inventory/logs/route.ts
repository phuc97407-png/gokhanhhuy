import { NextResponse } from "next/server";
import {
  inventoryCsvColumnSchema,
  inventoryExportQuerySchema,
  inventoryLogQuerySchema,
  type InventoryCsvColumn,
} from "@/lib/validators/inventory";
import {
  listInventoryLogs,
  listInventoryLogsForExport,
} from "@/services/inventory.service";

const defaultCsvColumns: InventoryCsvColumn[] = [
  "createdAt",
  "productName",
  "sku",
  "material",
  "color",
  "type",
  "quantity",
  "note",
];

function toCsvCell(value: string) {
  return `"${value.replace(/"/g, '""')}"`;
}

function buildCsvValueMap(
  log: Awaited<ReturnType<typeof listInventoryLogsForExport>>[number],
) {
  return {
    createdAt: new Date(log.createdAt).toLocaleString("vi-VN"),
    productName: log.variant.product.name,
    sku: log.variant.sku,
    material: log.variant.material,
    color: log.variant.color,
    type: log.type,
    quantity: String(log.quantity),
    note: (log.note ?? "").replace(/\n/g, " "),
  } as const;
}

const csvHeaderMap: Record<InventoryCsvColumn, string> = {
  createdAt: "Thời gian",
  productName: "Sản phẩm",
  sku: "SKU",
  material: "Chất liệu",
  color: "Màu",
  type: "Loại",
  quantity: "Số lượng",
  note: "Ghi chú",
};

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const format = searchParams.get("format");

    if (format === "csv") {
      const rawColumns = searchParams.getAll("columns");
      const parsedColumns =
        rawColumns.length > 0
          ? rawColumns.map((column) => inventoryCsvColumnSchema.parse(column))
          : undefined;

      const parsedExport = inventoryExportQuerySchema.parse({
        q: searchParams.get("q") ?? undefined,
        type: searchParams.get("type") ?? undefined,
        productId: searchParams.get("productId") ?? undefined,
        from: searchParams.get("from") ?? undefined,
        to: searchParams.get("to") ?? undefined,
        columns: parsedColumns,
      });

      const columns =
        parsedExport.columns && parsedExport.columns.length > 0
          ? parsedExport.columns
          : defaultCsvColumns;

      const logs = await listInventoryLogsForExport(parsedExport);
      const header = columns
        .map((column) => toCsvCell(csvHeaderMap[column]))
        .join(",");
      const rows = logs
        .map((log) => {
          const values = buildCsvValueMap(log);
          return columns.map((column) => toCsvCell(values[column])).join(",");
        })
        .join("\n");

      const csv = `${header}\n${rows}`;
      const date = new Date().toISOString().slice(0, 10);

      return new NextResponse(`\uFEFF${csv}`, {
        status: 200,
        headers: {
          "Content-Type": "text/csv; charset=utf-8",
          "Content-Disposition": `attachment; filename=inventory-logs-${date}.csv`,
        },
      });
    }

    const parsed = inventoryLogQuerySchema.parse({
      page: searchParams.get("page") ?? "1",
      pageSize:
        searchParams.get("pageSize") ?? searchParams.get("limit") ?? "20",
      limit: searchParams.get("limit") ?? "50",
      q: searchParams.get("q") ?? undefined,
      type: searchParams.get("type") ?? undefined,
      productId: searchParams.get("productId") ?? undefined,
      from: searchParams.get("from") ?? undefined,
      to: searchParams.get("to") ?? undefined,
    });

    const result = await listInventoryLogs(parsed);

    return NextResponse.json({
      success: true,
      data: result.items,
      meta: result.meta,
    });
  } catch {
    return NextResponse.json(
      { success: false, message: "Không thể tải lịch sử kho" },
      { status: 500 },
    );
  }
}
