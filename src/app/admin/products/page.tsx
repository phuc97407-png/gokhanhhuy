import { CategoryForm } from "@/components/forms/category-form";
import { AdminProductStudio } from "@/components/forms/admin-product-studio";
import { InventoryImportForm } from "@/components/forms/inventory-import-form";
import { InventoryLogTable } from "@/components/shared/inventory-log-table";
import { ProductInventoryOverview } from "@/components/shared/product-inventory-overview";

export default function AdminProductsPage() {
  const enforceMutatingAdminApi =
    process.env.ADMIN_ENFORCE_MUTATING_ADMIN_API === "true";

  return (
    <section className="space-y-6">
      <header>
        <p className="text-xs uppercase tracking-[0.2em] text-primary">
          Product Management
        </p>
        <h1 className="text-3xl font-bold">Quản lý sản phẩm và tồn kho</h1>
        <p className="text-muted-foreground">
          Quản lý danh mục, thông tin sản phẩm, biến thể giá và nhập xuất kho từ
          một màn hình điều phối.
        </p>
      </header>

      <AdminProductStudio />

      <ProductInventoryOverview />

      <div className="grid gap-4 lg:grid-cols-2">
        <CategoryForm />
        <InventoryImportForm />
      </div>

      <InventoryLogTable enforceMutatingAdminApi={enforceMutatingAdminApi} />
    </section>
  );
}
