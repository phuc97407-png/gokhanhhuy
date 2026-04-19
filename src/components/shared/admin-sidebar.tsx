import Link from "next/link";
import { BarChart3, Boxes, ClipboardList, MessageSquareText, Paintbrush } from "lucide-react";

const links = [
  { href: "/admin", label: "Dashboard", icon: BarChart3 },
  { href: "/admin/consultations", label: "Tư vấn", icon: MessageSquareText },
  { href: "/admin/products", label: "Sản phẩm", icon: Boxes },
  { href: "/admin/orders", label: "Đơn hàng", icon: ClipboardList },
  { href: "/admin/design", label: "Giao diện", icon: Paintbrush },
];

export function AdminSidebar() {
  return (
    <aside className="w-full border-b bg-sidebar p-4 md:w-72 md:border-r md:border-b-0 md:p-5">
      <p className="mb-1 text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
        Xưởng gỗ control
      </p>
      <h2 className="mb-4 text-2xl font-semibold">Admin Panel</h2>
      <nav className="flex gap-2 md:flex-col">
        {links.map((link) => {
          const Icon = link.icon;
          return (
            <Link
              key={link.href}
              href={link.href}
              className="inline-flex items-center gap-2 rounded-xl border border-sidebar-border/70 bg-card px-3 py-2 text-sm hover:border-primary/40 hover:bg-white"
            >
              <Icon className="size-4" />
              {link.label}
            </Link>
          );
        })}
      </nav>

      <div className="mt-6 rounded-xl border border-dashed border-primary/30 bg-white/70 p-3 text-xs text-muted-foreground">
        Mẹo nhanh: Bạn có thể vào &quot;Giao diện&quot; để đổi màu chủ đạo và
        banner trang chủ mà không cần deploy lại.
      </div>
    </aside>
  );
}
