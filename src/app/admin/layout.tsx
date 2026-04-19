import type { ReactNode } from "react";
import { Bell } from "lucide-react";
import { AdminSidebar } from "@/components/shared/admin-sidebar";

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-[linear-gradient(180deg,#f9f5ef_0%,#f3ebe0_100%)] md:flex">
      <AdminSidebar />
      <div className="flex min-h-screen flex-1 flex-col">
        <header className="border-b border-primary/15 bg-white/75 px-4 py-3 backdrop-blur-sm md:px-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">
                Trung tâm điều hành
              </p>
              <p className="text-sm font-medium">
                Quản lý sản xuất và đơn hàng
              </p>
            </div>
            <div className="flex items-center gap-3">
              <button
                type="button"
                className="relative rounded-full border bg-white p-2"
                aria-label="Thông báo"
              >
                <Bell className="size-4 text-muted-foreground" />
                <span className="absolute right-1 top-1 size-1.5 rounded-full bg-red-500" />
              </button>
              <div className="rounded-full border bg-white px-3 py-1.5 text-sm font-medium">
                Admin xưởng gỗ
              </div>
            </div>
          </div>
        </header>
        <main className="flex-1 p-4 md:p-6">{children}</main>
      </div>
    </div>
  );
}
