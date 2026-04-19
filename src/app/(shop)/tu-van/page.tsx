"use client";

import Link from "next/link";
import { useState } from "react";
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Clock,
  MapPin,
  MessageSquareText,
  Phone,
  Ruler,
  Send,
  Shield,
  Sparkles,
  User,
} from "lucide-react";

type ServiceType = "FURNITURE" | "RENOVATION" | "CONSULTATION";

const serviceTypes: { value: ServiceType; label: string; desc: string }[] = [
  {
    value: "FURNITURE",
    label: "Nội thất theo yêu cầu",
    desc: "Bàn, ghế, tủ, kệ, giường... thiết kế riêng",
  },
  {
    value: "RENOVATION",
    label: "Cải tạo & thi công trọn gói",
    desc: "Thi công nội thất toàn bộ công trình",
  },
  {
    value: "CONSULTATION",
    label: "Tư vấn chung",
    desc: "Tư vấn chất liệu, phong cách, báo giá",
  },
];

const budgetOptions = [
  "Dưới 50 triệu",
  "50 - 150 triệu",
  "150 - 500 triệu",
  "500 triệu - 1 tỷ",
  "Trên 1 tỷ",
  "Chưa xác định",
];

const styleOptions = [
  "Hiện đại tối giản",
  "Indochine",
  "Scandinavian",
  "Cổ điển sang trọng",
  "Tự nhiên mộc mạc",
  "Khác / Chưa rõ",
];

const roomTypes = [
  "Phòng khách",
  "Phòng ngủ",
  "Phòng bếp",
  "Phòng ăn",
  "Phòng làm việc",
  "Showroom / Cửa hàng",
  "Toàn bộ căn hộ / Nhà",
];

interface FormData {
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  address: string;
  type: ServiceType;
  budget: string;
  area: string;
  style: string;
  rooms: string[];
  preferredDate: string;
  preferredTime: string;
  message: string;
}

const initialForm: FormData = {
  customerName: "",
  customerPhone: "",
  customerEmail: "",
  address: "",
  type: "CONSULTATION",
  budget: "",
  area: "",
  style: "",
  rooms: [],
  preferredDate: "",
  preferredTime: "",
  message: "",
};

export default function ConsultationPage() {
  const [step, setStep] = useState(1);
  const [form, setForm] = useState<FormData>(initialForm);
  const [loading, setLoading] = useState(false);
  const [resultCode, setResultCode] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const totalSteps = 3;

  function updateField<K extends keyof FormData>(key: K, value: FormData[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  function toggleRoom(room: string) {
    setForm((prev) => ({
      ...prev,
      rooms: prev.rooms.includes(room)
        ? prev.rooms.filter((r) => r !== room)
        : [...prev.rooms, room],
    }));
  }

  function canGoNext(): boolean {
    if (step === 1) {
      return form.customerName.length >= 2 && form.customerPhone.length >= 9;
    }
    if (step === 2) {
      return form.message.length >= 10;
    }
    return true;
  }

  async function handleSubmit() {
    setLoading(true);
    setError(null);

    const roomsText = form.rooms.length > 0 ? `\nKhu vực: ${form.rooms.join(", ")}` : "";
    const timeText = form.preferredTime ? ` (${form.preferredTime})` : "";
    const fullMessage = form.message + roomsText;

    try {
      const res = await fetch("/api/consultations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: form.customerName,
          customerPhone: form.customerPhone,
          customerEmail: form.customerEmail || undefined,
          address: form.address || undefined,
          type: form.type,
          budget: form.budget || undefined,
          area: form.area || undefined,
          style: form.style || undefined,
          message: fullMessage,
          preferredDate: form.preferredDate
            ? form.preferredDate + timeText
            : undefined,
        }),
      });

      const json = await res.json();
      if (!res.ok) throw new Error(json.message || "Không thể gửi yêu cầu");

      setResultCode(json.data.code);
      setStep(4); // success
    } catch (err) {
      setError(err instanceof Error ? err.message : "Đã có lỗi xảy ra");
    } finally {
      setLoading(false);
    }
  }

  // Success state
  if (step === 4 && resultCode) {
    return (
      <section className="mx-auto max-w-2xl space-y-6 py-10 text-center">
        <div className="mx-auto flex size-20 items-center justify-center rounded-full bg-green-100">
          <CheckCircle2 className="size-10 text-green-600" />
        </div>
        <h1 className="text-3xl font-semibold">Gửi yêu cầu thành công!</h1>
        <p className="text-muted-foreground">
          Mã yêu cầu của bạn là{" "}
          <span className="rounded-lg bg-primary/10 px-3 py-1 font-mono font-semibold text-primary">
            {resultCode}
          </span>
        </p>
        <div className="mx-auto max-w-md space-y-3 rounded-2xl border border-primary/15 bg-white p-5 text-left text-sm">
          <p className="font-medium">📞 Bước tiếp theo:</p>
          <ol className="list-inside list-decimal space-y-1.5 text-muted-foreground">
            <li>Đội ngũ tư vấn sẽ gọi điện cho bạn trong vòng <strong className="text-foreground">2 giờ</strong> (giờ hành chính).</li>
            <li>Nếu bạn chọn khảo sát tại nhà, kỹ thuật viên sẽ đến theo lịch hẹn.</li>
            <li>Báo giá chi tiết được gửi trong vòng <strong className="text-foreground">24 giờ</strong> sau khảo sát.</li>
          </ol>
        </div>
        <div className="flex justify-center gap-3">
          <Link
            href="/"
            className="rounded-full border border-primary/30 px-5 py-2.5 text-sm transition-colors hover:bg-primary/5"
          >
            Về trang chủ
          </Link>
          <Link
            href="/products"
            className="rounded-full bg-primary px-5 py-2.5 text-sm text-primary-foreground transition-colors hover:brightness-110"
          >
            Xem sản phẩm
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section className="space-y-6">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-sm text-muted-foreground">
        <Link href="/" className="transition-colors hover:text-primary">Trang chủ</Link>
        <span>/</span>
        <span className="text-foreground">Tư vấn & Đặt lịch</span>
      </nav>

      <div className="grid gap-6 lg:grid-cols-[1fr_0.38fr]">
        {/* Main form */}
        <div className="space-y-5">
          {/* Header */}
          <header className="space-y-2 rounded-3xl border border-primary/15 bg-white/90 p-6 shadow-sm">
            <p className="text-xs uppercase tracking-[0.2em] text-primary">Miễn phí tư vấn</p>
            <h1 className="text-3xl font-semibold md:text-4xl">Đặt lịch tư vấn & khảo sát</h1>
            <p className="text-muted-foreground">
              Điền thông tin bên dưới, đội ngũ Gỗ Khánh Huy sẽ liên hệ tư vấn miễn phí trong vòng 2 giờ.
            </p>

            {/* Stepper */}
            <div className="flex items-center gap-2 pt-2">
              {["Thông tin", "Chi tiết nhu cầu", "Xác nhận"].map((label, i) => (
                <div key={label} className="flex items-center gap-2">
                  <div
                    className={`flex size-8 items-center justify-center rounded-full text-xs font-bold transition-colors ${
                      step > i + 1
                        ? "bg-green-500 text-white"
                        : step === i + 1
                          ? "bg-primary text-primary-foreground"
                          : "bg-muted text-muted-foreground"
                    }`}
                  >
                    {step > i + 1 ? "✓" : i + 1}
                  </div>
                  <span className={`text-xs ${step === i + 1 ? "font-medium text-foreground" : "text-muted-foreground"}`}>
                    {label}
                  </span>
                  {i < 2 && <div className="h-px w-6 bg-border lg:w-10" />}
                </div>
              ))}
            </div>
          </header>

          {/* Step 1: Contact info */}
          {step === 1 && (
            <div className="space-y-4 rounded-3xl border border-primary/15 bg-white/90 p-6 shadow-sm">
              <h2 className="flex items-center gap-2 text-xl font-semibold">
                <User className="size-5 text-primary" />
                Thông tin liên hệ
              </h2>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label className="text-sm font-medium">
                    Họ và tên <span className="text-red-500">*</span>
                  </label>
                  <input
                    className="w-full rounded-xl border border-primary/20 bg-[#fff8ef] px-4 py-2.5 text-sm outline-none transition-colors focus:border-primary focus:ring-1 focus:ring-primary/30"
                    placeholder="Nguyễn Văn A"
                    value={form.customerName}
                    onChange={(e) => updateField("customerName", e.target.value)}
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-sm font-medium">
                    Số điện thoại <span className="text-red-500">*</span>
                  </label>
                  <input
                    className="w-full rounded-xl border border-primary/20 bg-[#fff8ef] px-4 py-2.5 text-sm outline-none transition-colors focus:border-primary focus:ring-1 focus:ring-primary/30"
                    placeholder="0912 345 678"
                    value={form.customerPhone}
                    onChange={(e) => updateField("customerPhone", e.target.value)}
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-sm font-medium">Email</label>
                  <input
                    type="email"
                    className="w-full rounded-xl border border-primary/20 bg-[#fff8ef] px-4 py-2.5 text-sm outline-none transition-colors focus:border-primary focus:ring-1 focus:ring-primary/30"
                    placeholder="email@example.com"
                    value={form.customerEmail}
                    onChange={(e) => updateField("customerEmail", e.target.value)}
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-sm font-medium">Địa chỉ công trình</label>
                  <input
                    className="w-full rounded-xl border border-primary/20 bg-[#fff8ef] px-4 py-2.5 text-sm outline-none transition-colors focus:border-primary focus:ring-1 focus:ring-primary/30"
                    placeholder="Số nhà, đường, quận/huyện, TP"
                    value={form.address}
                    onChange={(e) => updateField("address", e.target.value)}
                  />
                </div>
              </div>

              {/* Service type */}
              <div className="space-y-2">
                <label className="text-sm font-medium">Loại dịch vụ</label>
                <div className="grid gap-2 sm:grid-cols-3">
                  {serviceTypes.map((svc) => (
                    <button
                      key={svc.value}
                      type="button"
                      onClick={() => updateField("type", svc.value)}
                      className={`rounded-xl border p-3 text-left transition-all ${
                        form.type === svc.value
                          ? "border-primary bg-primary/5 ring-1 ring-primary/30"
                          : "border-primary/15 bg-[#fff8ef] hover:border-primary/30"
                      }`}
                    >
                      <p className="text-sm font-medium">{svc.label}</p>
                      <p className="mt-0.5 text-xs text-muted-foreground">{svc.desc}</p>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Step 2: Details */}
          {step === 2 && (
            <div className="space-y-4 rounded-3xl border border-primary/15 bg-white/90 p-6 shadow-sm">
              <h2 className="flex items-center gap-2 text-xl font-semibold">
                <MessageSquareText className="size-5 text-primary" />
                Chi tiết nhu cầu
              </h2>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label className="text-sm font-medium">Ngân sách dự kiến</label>
                  <select
                    className="w-full rounded-xl border border-primary/20 bg-[#fff8ef] px-4 py-2.5 text-sm outline-none focus:border-primary"
                    value={form.budget}
                    onChange={(e) => updateField("budget", e.target.value)}
                  >
                    <option value="">-- Chọn khoảng ngân sách --</option>
                    {budgetOptions.map((b) => (
                      <option key={b} value={b}>{b}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-sm font-medium">Diện tích (m²)</label>
                  <input
                    className="w-full rounded-xl border border-primary/20 bg-[#fff8ef] px-4 py-2.5 text-sm outline-none focus:border-primary"
                    placeholder="VD: 85"
                    value={form.area}
                    onChange={(e) => updateField("area", e.target.value)}
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-sm font-medium">Phong cách mong muốn</label>
                  <select
                    className="w-full rounded-xl border border-primary/20 bg-[#fff8ef] px-4 py-2.5 text-sm outline-none focus:border-primary"
                    value={form.style}
                    onChange={(e) => updateField("style", e.target.value)}
                  >
                    <option value="">-- Chọn phong cách --</option>
                    {styleOptions.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-sm font-medium">Ngày muốn được tư vấn</label>
                  <input
                    type="date"
                    className="w-full rounded-xl border border-primary/20 bg-[#fff8ef] px-4 py-2.5 text-sm outline-none focus:border-primary"
                    value={form.preferredDate}
                    onChange={(e) => updateField("preferredDate", e.target.value)}
                  />
                </div>
              </div>

              {/* Time preference */}
              <div className="space-y-1.5">
                <label className="text-sm font-medium">Khung giờ thuận tiện</label>
                <div className="flex flex-wrap gap-2">
                  {["Sáng (8h-12h)", "Chiều (13h-17h)", "Tối (18h-21h)", "Bất kỳ"].map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => updateField("preferredTime", t)}
                      className={`rounded-full border px-3 py-1.5 text-xs transition-all ${
                        form.preferredTime === t
                          ? "border-primary bg-primary/10 text-primary"
                          : "border-primary/15 bg-[#fff8ef] hover:border-primary/30"
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              {/* Room types */}
              <div className="space-y-1.5">
                <label className="text-sm font-medium">Khu vực cần thi công</label>
                <div className="flex flex-wrap gap-2">
                  {roomTypes.map((room) => (
                    <button
                      key={room}
                      type="button"
                      onClick={() => toggleRoom(room)}
                      className={`rounded-full border px-3 py-1.5 text-xs transition-all ${
                        form.rooms.includes(room)
                          ? "border-primary bg-primary/10 text-primary"
                          : "border-primary/15 bg-[#fff8ef] hover:border-primary/30"
                      }`}
                    >
                      {room}
                    </button>
                  ))}
                </div>
              </div>

              {/* Message */}
              <div className="space-y-1.5">
                <label className="text-sm font-medium">
                  Mô tả chi tiết mong muốn <span className="text-red-500">*</span>
                </label>
                <textarea
                  className="min-h-[120px] w-full rounded-xl border border-primary/20 bg-[#fff8ef] px-4 py-3 text-sm outline-none focus:border-primary focus:ring-1 focus:ring-primary/30"
                  placeholder="VD: Mình cần đóng bộ tủ bếp trên dưới bằng gỗ sồi, kích thước 3m2, kiểu chữ L. Muốn có ngăn kéo gia vị xoay 360°..."
                  value={form.message}
                  onChange={(e) => updateField("message", e.target.value)}
                />
                <p className="text-xs text-muted-foreground">
                  Càng mô tả chi tiết, tư vấn viên càng chuẩn bị kỹ và tiết kiệm thời gian cho bạn.
                </p>
              </div>
            </div>
          )}

          {/* Step 3: Review */}
          {step === 3 && (
            <div className="space-y-4 rounded-3xl border border-primary/15 bg-white/90 p-6 shadow-sm">
              <h2 className="flex items-center gap-2 text-xl font-semibold">
                <CheckCircle2 className="size-5 text-primary" />
                Xác nhận thông tin
              </h2>

              <div className="space-y-3">
                <ReviewRow icon={<User className="size-4" />} label="Họ tên" value={form.customerName} />
                <ReviewRow icon={<Phone className="size-4" />} label="Điện thoại" value={form.customerPhone} />
                {form.customerEmail && <ReviewRow icon={<Sparkles className="size-4" />} label="Email" value={form.customerEmail} />}
                {form.address && <ReviewRow icon={<MapPin className="size-4" />} label="Địa chỉ" value={form.address} />}
                <ReviewRow icon={<Sparkles className="size-4" />} label="Dịch vụ" value={serviceTypes.find((s) => s.value === form.type)?.label || ""} />
                {form.budget && <ReviewRow icon={<Sparkles className="size-4" />} label="Ngân sách" value={form.budget} />}
                {form.area && <ReviewRow icon={<Ruler className="size-4" />} label="Diện tích" value={form.area + " m²"} />}
                {form.style && <ReviewRow icon={<Sparkles className="size-4" />} label="Phong cách" value={form.style} />}
                {form.rooms.length > 0 && <ReviewRow icon={<Sparkles className="size-4" />} label="Khu vực" value={form.rooms.join(", ")} />}
                {form.preferredDate && (
                  <ReviewRow
                    icon={<Calendar className="size-4" />}
                    label="Ngày hẹn"
                    value={`${form.preferredDate}${form.preferredTime ? ` (${form.preferredTime})` : ""}`}
                  />
                )}
                <div className="rounded-xl border border-primary/10 bg-[#fff8ef] p-3">
                  <p className="mb-1 text-xs font-medium text-muted-foreground">Mô tả mong muốn:</p>
                  <p className="whitespace-pre-wrap text-sm">{form.message}</p>
                </div>
              </div>

              {error && (
                <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-600">
                  {error}
                </p>
              )}
            </div>
          )}

          {/* Navigation buttons */}
          <div className="flex items-center justify-between">
            {step > 1 ? (
              <button
                type="button"
                onClick={() => setStep((s) => s - 1)}
                className="inline-flex items-center gap-1.5 rounded-full border border-primary/30 px-5 py-2.5 text-sm transition-colors hover:bg-primary/5"
              >
                <ArrowLeft className="size-4" /> Quay lại
              </button>
            ) : (
              <div />
            )}

            {step < totalSteps ? (
              <button
                type="button"
                disabled={!canGoNext()}
                onClick={() => setStep((s) => s + 1)}
                className="rounded-full bg-primary px-6 py-2.5 text-sm text-primary-foreground transition-colors hover:brightness-110 disabled:opacity-40"
              >
                Tiếp theo
              </button>
            ) : (
              <button
                type="button"
                disabled={loading}
                onClick={handleSubmit}
                className="inline-flex items-center gap-2 rounded-full bg-primary px-6 py-2.5 text-sm text-primary-foreground transition-colors hover:brightness-110 disabled:opacity-50"
              >
                {loading ? (
                  "Đang gửi..."
                ) : (
                  <>
                    <Send className="size-4" /> Gửi yêu cầu tư vấn
                  </>
                )}
              </button>
            )}
          </div>
        </div>

        {/* Right sidebar - Trust signals */}
        <aside className="space-y-4 lg:mt-0">
          <div className="space-y-3 rounded-3xl border border-primary/15 bg-white/90 p-5 shadow-sm">
            <h3 className="font-semibold">Vì sao chọn Gỗ Khánh Huy?</h3>
            <div className="space-y-3">
              {[
                { icon: Shield, title: "Bảo hành 24-36 tháng", desc: "Cam kết bảo hành kết cấu, sơn PU và phụ kiện." },
                { icon: Clock, title: "Tư vấn trong 2 giờ", desc: "Đội ngũ gọi lại trong 2 giờ giờ hành chính." },
                { icon: Ruler, title: "Khảo sát miễn phí", desc: "Kỹ thuật viên đo đạc tại nhà, hoàn toàn miễn phí." },
                { icon: Sparkles, title: "15+ năm kinh nghiệm", desc: "Xưởng gỗ thủ công từ 2011, hơn 500 công trình." },
              ].map((item) => (
                <div key={item.title} className="flex gap-3 rounded-xl border border-primary/10 bg-[#fff8ef] p-3">
                  <item.icon className="mt-0.5 size-5 shrink-0 text-primary" />
                  <div>
                    <p className="text-sm font-medium">{item.title}</p>
                    <p className="text-xs text-muted-foreground">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-2 rounded-3xl border border-primary/20 bg-[#f6ecdf] p-5 shadow-sm">
            <p className="text-sm font-semibold">📞 Cần tư vấn gấp?</p>
            <p className="text-xs text-muted-foreground">Gọi trực tiếp cho đội ngũ kỹ thuật:</p>
            <a
              href="tel:0986975114"
              className="inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-sm text-primary-foreground"
            >
              <Phone className="size-4" /> 0986 975 114
            </a>
          </div>
        </aside>
      </div>
    </section>
  );
}

function ReviewRow({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-primary/10 bg-[#fff8ef] px-3 py-2.5">
      <span className="text-primary">{icon}</span>
      <span className="text-sm text-muted-foreground">{label}:</span>
      <span className="text-sm font-medium">{value}</span>
    </div>
  );
}
