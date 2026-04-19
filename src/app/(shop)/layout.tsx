import type { ReactNode } from "react";
import {
  APP_NAME,
  SUPPORT_PHONE_LABEL,
  WORKSHOP_ADDRESS,
} from "@/constants/app";
import { FloatingChatButton } from "@/components/shared/floating-chat-button";
import { SiteHeader } from "@/components/shared/site-header";

export default function ShopLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_right,#f4e7d8_0,#f8f2e8_35%,#f3ede4_70%)]">
      <SiteHeader />
      <main className="mx-auto w-full max-w-7xl px-4 py-8 md:px-6 lg:py-10">
        {children}
      </main>
      <FloatingChatButton />
      <footer className="border-t border-primary/15 bg-[#2b1d12] text-[#f6ebde]">
        <div className="mx-auto grid w-full max-w-7xl gap-6 px-4 py-10 md:grid-cols-2 md:px-6 lg:grid-cols-4">
          <div className="space-y-2">
            <p className="font-heading text-2xl">{APP_NAME}</p>
            <p className="text-sm text-[#e3d2bf]">
              Chuyên gia công nội thất gỗ tự nhiên, thiết kế theo yêu cầu và thi
              công trọn gói cho căn hộ, nhà phố, showroom.
            </p>
          </div>

          <div className="space-y-2 text-sm">
            <p className="text-xs uppercase tracking-[0.2em] text-[#d8b083]">
              Dịch vụ
            </p>
            <p>Tư vấn thiết kế theo không gian thực tế</p>
            <p>Sản xuất trực tiếp tại xưởng</p>
            <p>Lắp đặt và hoàn thiện tại công trình</p>
          </div>

          <div className="space-y-2 text-sm">
            <p className="text-xs uppercase tracking-[0.2em] text-[#d8b083]">
              Chính sách
            </p>
            <p>Bảo hành kết cấu từ 24-36 tháng</p>
            <p>Hỗ trợ đổi phương án màu sơn</p>
            <p>Kiểm tra nghiệm thu 2 bước trước bàn giao</p>
          </div>

          <div className="space-y-2 text-sm">
            <p className="text-xs uppercase tracking-[0.2em] text-[#d8b083]">
              Liên hệ
            </p>
            <p>Hotline: {SUPPORT_PHONE_LABEL}</p>
            <p>Zalo tư vấn: {SUPPORT_PHONE_LABEL}</p>
            <p>Địa chỉ xưởng: {WORKSHOP_ADDRESS}</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
