import { AdminDashboardInsights } from "@/components/shared/admin-dashboard-insights";
import { RevenueChart } from "@/components/shared/revenue-chart";
import Link from "next/link";

export default function AdminDashboardPage() {
  const quickActions = [
    {
      title: "Xem yêu cầu tư vấn mới",
      description: "Liên hệ khách hàng và cập nhật trạng thái tư vấn.",
      href: "/admin/consultations",
      cta: "Mở tư vấn",
    },
    {
      title: "Xử lý đơn chờ thanh toán",
      description: "Xác nhận chuyển khoản và đẩy đơn sang trạng thái xử lý.",
      href: "/admin/orders",
      cta: "Mở đơn hàng",
    },
    {
      title: "Cập nhật tồn kho biến thể",
      description: "Điều chỉnh SKU, giá và tồn để đồng bộ vận hành xưởng.",
      href: "/admin/products",
      cta: "Mở sản phẩm",
    },
    {
      title: "Tối ưu nhận diện storefront",
      description: "Đổi màu chủ đạo, banner và xem preview ngay lập tức.",
      href: "/admin/design",
      cta: "Mở giao diện",
    },
  ];

  return (
    <section className="space-y-6">
      <header>
        <p className="text-xs uppercase tracking-[0.2em] text-primary">
          Dashboard
        </p>
        <h1 className="text-3xl font-bold">Tổng quan vận hành xưởng gỗ</h1>
        <p className="text-muted-foreground">
          Theo dõi doanh thu, đơn mới và cảnh báo tồn kho để điều phối sản xuất
          theo ngày.
        </p>
      </header>

      <AdminDashboardInsights />

      <section className="grid gap-4 lg:grid-cols-3">
        {quickActions.map((action) => (
          <article
            key={action.title}
            className="rounded-2xl border border-primary/15 bg-white p-4"
          >
            <h2 className="text-lg font-semibold">{action.title}</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {action.description}
            </p>
            <Link
              href={action.href}
              className="mt-3 inline-flex rounded-full border border-primary/30 px-3 py-1.5 text-xs font-medium text-primary"
            >
              {action.cta}
            </Link>
          </article>
        ))}
      </section>

      <RevenueChart />
    </section>
  );
}
