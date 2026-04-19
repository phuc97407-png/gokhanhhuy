"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Calendar,
  ChevronDown,
  ChevronUp,
  Clock,
  MapPin,
  MessageSquareText,
  Phone,
  Ruler,
  Save,
  Sparkles,
  User,
} from "lucide-react";

type Status = "NEW" | "CONTACTED" | "IN_PROGRESS" | "COMPLETED" | "CANCELLED";

interface Consultation {
  id: string;
  code: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string | null;
  address: string | null;
  type: string;
  status: Status;
  budget: string | null;
  area: string | null;
  style: string | null;
  message: string;
  preferredDate: string | null;
  adminNote: string | null;
  createdAt: string;
}

const statusConfig: Record<Status, { label: string; color: string; bg: string }> = {
  NEW: { label: "Mới", color: "text-red-700", bg: "bg-red-100 border-red-200" },
  CONTACTED: { label: "Đã liên hệ", color: "text-amber-700", bg: "bg-amber-100 border-amber-200" },
  IN_PROGRESS: { label: "Đang tư vấn", color: "text-blue-700", bg: "bg-blue-100 border-blue-200" },
  COMPLETED: { label: "Hoàn thành", color: "text-green-700", bg: "bg-green-100 border-green-200" },
  CANCELLED: { label: "Đã hủy", color: "text-gray-500", bg: "bg-gray-100 border-gray-200" },
};

const typeLabels: Record<string, string> = {
  FURNITURE: "Nội thất theo yêu cầu",
  RENOVATION: "Cải tạo & thi công",
  CONSULTATION: "Tư vấn chung",
};

const statusOrder: Status[] = ["NEW", "CONTACTED", "IN_PROGRESS", "COMPLETED", "CANCELLED"];

export default function AdminConsultationsPage() {
  const [consultations, setConsultations] = useState<Consultation[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<Status | "ALL">("ALL");
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [editNote, setEditNote] = useState("");
  const [editStatus, setEditStatus] = useState<Status>("NEW");
  const [saving, setSaving] = useState(false);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const url = filter === "ALL" ? "/api/consultations" : `/api/consultations?status=${filter}`;
      const res = await fetch(url);
      const json = await res.json();
      if (json.success) setConsultations(json.data);
    } catch {
      /* silently fail */
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  function expandRow(c: Consultation) {
    if (expandedId === c.id) {
      setExpandedId(null);
    } else {
      setExpandedId(c.id);
      setEditNote(c.adminNote || "");
      setEditStatus(c.status);
    }
  }

  async function handleSave(id: string) {
    setSaving(true);
    try {
      await fetch(`/api/admin/consultations/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: editStatus, adminNote: editNote }),
      });
      await fetchData();
      setExpandedId(null);
    } catch {
      /* silently fail */
    } finally {
      setSaving(false);
    }
  }

  const newCount = consultations.filter((c) => c.status === "NEW").length;

  return (
    <section className="space-y-5">
      <header>
        <p className="text-xs uppercase tracking-[0.2em] text-primary">Tư vấn</p>
        <h1 className="text-3xl font-bold">Yêu cầu tư vấn & đặt lịch</h1>
        <p className="text-muted-foreground">
          Quản lý yêu cầu tư vấn từ khách hàng. Cập nhật trạng thái sau khi liên hệ.
        </p>
      </header>

      {/* Stats */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {statusOrder.map((s) => {
          const count = consultations.filter((c) => c.status === s).length;
          const cfg = statusConfig[s];
          return (
            <button
              key={s}
              type="button"
              onClick={() => setFilter(filter === s ? "ALL" : s)}
              className={`rounded-xl border p-3 text-left transition-all ${
                filter === s ? "ring-2 ring-primary" : ""
              } ${cfg.bg}`}
            >
              <p className={`text-2xl font-bold ${cfg.color}`}>{count}</p>
              <p className="text-xs text-muted-foreground">{cfg.label}</p>
            </button>
          );
        })}
      </div>

      {/* Filter bar */}
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => setFilter("ALL")}
          className={`rounded-full border px-3 py-1.5 text-xs transition-all ${
            filter === "ALL" ? "border-primary bg-primary text-primary-foreground" : "border-primary/20 hover:border-primary/40"
          }`}
        >
          Tất cả ({consultations.length})
        </button>
        {statusOrder.map((s) => {
          const count = consultations.filter((c) => c.status === s).length;
          if (count === 0 && filter !== s) return null;
          const cfg = statusConfig[s];
          return (
            <button
              key={s}
              type="button"
              onClick={() => setFilter(filter === s ? "ALL" : s)}
              className={`rounded-full border px-3 py-1.5 text-xs transition-all ${
                filter === s ? "border-primary bg-primary text-primary-foreground" : `${cfg.bg} ${cfg.color}`
              }`}
            >
              {cfg.label} ({count})
            </button>
          );
        })}
      </div>

      {/* Table */}
      {loading ? (
        <div className="rounded-2xl border border-primary/15 bg-white p-8 text-center text-muted-foreground">
          Đang tải...
        </div>
      ) : consultations.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-primary/30 bg-[#fff8ef] p-8 text-center">
          <MessageSquareText className="mx-auto mb-2 size-8 text-primary/40" />
          <p className="text-muted-foreground">Chưa có yêu cầu tư vấn nào.</p>
        </div>
      ) : (
        <div className="space-y-2">
          {consultations.map((c) => {
            const cfg = statusConfig[c.status];
            const isExpanded = expandedId === c.id;

            return (
              <div key={c.id} className="overflow-hidden rounded-2xl border border-primary/15 bg-white shadow-sm">
                {/* Row */}
                <button
                  type="button"
                  onClick={() => expandRow(c)}
                  className="flex w-full items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-[#fff8ef]"
                >
                  {/* Status badge */}
                  <span className={`shrink-0 rounded-full border px-2.5 py-1 text-xs font-medium ${cfg.bg} ${cfg.color}`}>
                    {cfg.label}
                  </span>

                  {/* Code */}
                  <span className="shrink-0 font-mono text-xs text-muted-foreground">{c.code}</span>

                  {/* Name */}
                  <span className="min-w-0 flex-1 truncate text-sm font-medium">{c.customerName}</span>

                  {/* Phone */}
                  <span className="hidden shrink-0 text-sm text-muted-foreground sm:inline">{c.customerPhone}</span>

                  {/* Type */}
                  <span className="hidden shrink-0 rounded-full border border-primary/15 bg-[#fff8ef] px-2 py-0.5 text-xs lg:inline">
                    {typeLabels[c.type] || c.type}
                  </span>

                  {/* Date */}
                  <span className="hidden shrink-0 text-xs text-muted-foreground xl:inline">
                    {new Date(c.createdAt).toLocaleDateString("vi-VN")}
                  </span>

                  {isExpanded ? <ChevronUp className="size-4 shrink-0" /> : <ChevronDown className="size-4 shrink-0" />}
                </button>

                {/* Expanded detail */}
                {isExpanded && (
                  <div className="border-t border-primary/10 bg-[#fefbf6] px-4 py-4">
                    <div className="grid gap-4 lg:grid-cols-[1fr_0.4fr]">
                      {/* Left - Customer info */}
                      <div className="space-y-3">
                        <h3 className="text-sm font-semibold text-primary">Thông tin khách hàng</h3>
                        <div className="grid gap-2 sm:grid-cols-2">
                          <InfoItem icon={<User className="size-3.5" />} label="Họ tên" value={c.customerName} />
                          <InfoItem icon={<Phone className="size-3.5" />} label="SĐT" value={c.customerPhone} isPhone />
                          {c.customerEmail && <InfoItem icon={<Sparkles className="size-3.5" />} label="Email" value={c.customerEmail} />}
                          {c.address && <InfoItem icon={<MapPin className="size-3.5" />} label="Địa chỉ" value={c.address} />}
                          <InfoItem icon={<Sparkles className="size-3.5" />} label="Dịch vụ" value={typeLabels[c.type] || c.type} />
                          {c.budget && <InfoItem icon={<Sparkles className="size-3.5" />} label="Ngân sách" value={c.budget} />}
                          {c.area && <InfoItem icon={<Ruler className="size-3.5" />} label="Diện tích" value={c.area} />}
                          {c.style && <InfoItem icon={<Sparkles className="size-3.5" />} label="Phong cách" value={c.style} />}
                          {c.preferredDate && <InfoItem icon={<Calendar className="size-3.5" />} label="Ngày hẹn" value={c.preferredDate} />}
                          <InfoItem icon={<Clock className="size-3.5" />} label="Ngày gửi" value={new Date(c.createdAt).toLocaleString("vi-VN")} />
                        </div>

                        <div className="rounded-xl border border-primary/10 bg-white p-3">
                          <p className="mb-1 text-xs font-medium text-muted-foreground">Mô tả mong muốn:</p>
                          <p className="whitespace-pre-wrap text-sm">{c.message}</p>
                        </div>
                      </div>

                      {/* Right - Admin actions */}
                      <div className="space-y-3">
                        <h3 className="text-sm font-semibold text-primary">Cập nhật trạng thái</h3>

                        <select
                          className="w-full rounded-xl border border-primary/20 bg-white px-3 py-2 text-sm"
                          value={editStatus}
                          onChange={(e) => setEditStatus(e.target.value as Status)}
                        >
                          {statusOrder.map((s) => (
                            <option key={s} value={s}>{statusConfig[s].label}</option>
                          ))}
                        </select>

                        <textarea
                          className="min-h-[100px] w-full rounded-xl border border-primary/20 bg-white px-3 py-2 text-sm outline-none focus:border-primary"
                          placeholder="Ghi chú nội bộ (chỉ admin thấy)..."
                          value={editNote}
                          onChange={(e) => setEditNote(e.target.value)}
                        />

                        <button
                          type="button"
                          disabled={saving}
                          onClick={() => handleSave(c.id)}
                          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm text-primary-foreground transition-colors hover:brightness-110 disabled:opacity-50"
                        >
                          <Save className="size-4" />
                          {saving ? "Đang lưu..." : "Lưu thay đổi"}
                        </button>

                        {/* Quick call button */}
                        <a
                          href={`tel:${c.customerPhone}`}
                          className="flex w-full items-center justify-center gap-2 rounded-xl border border-green-300 bg-green-50 px-4 py-2.5 text-sm font-medium text-green-700 transition-colors hover:bg-green-100"
                        >
                          <Phone className="size-4" />
                          Gọi {c.customerPhone}
                        </a>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}

function InfoItem({ icon, label, value, isPhone }: { icon: React.ReactNode; label: string; value: string; isPhone?: boolean }) {
  return (
    <div className="flex items-center gap-2 rounded-lg border border-primary/10 bg-white px-2.5 py-2">
      <span className="text-primary">{icon}</span>
      <span className="text-xs text-muted-foreground">{label}:</span>
      {isPhone ? (
        <a href={`tel:${value}`} className="text-sm font-medium text-primary hover:underline">{value}</a>
      ) : (
        <span className="text-sm font-medium">{value}</span>
      )}
    </div>
  );
}
