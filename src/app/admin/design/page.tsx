"use client";

/* eslint-disable @next/next/no-img-element */

import { useEffect, useMemo, useState } from "react";
import {
  APPEARANCE_STORAGE_KEYS,
  defaultHomeBanners,
  type HomeBannerSlide,
} from "@/constants/appearance";

interface BannerItem {
  id: string;
  title: string;
  subtitle?: string;
  imageUrl: string;
}

const DEFAULT_PRIMARY = "#7a5132";

function createEmptyBanner(): BannerItem {
  return {
    id: `banner-${Date.now()}`,
    title: "",
    subtitle: "",
    imageUrl: "",
  };
}

function getInitialPrimaryColor() {
  if (typeof window === "undefined") {
    return DEFAULT_PRIMARY;
  }

  return (
    window.localStorage.getItem(APPEARANCE_STORAGE_KEYS.primaryColor) ??
    DEFAULT_PRIMARY
  );
}

function getInitialBanners() {
  if (typeof window === "undefined") {
    return defaultHomeBanners;
  }

  const savedBanners = window.localStorage.getItem(
    APPEARANCE_STORAGE_KEYS.homeBanners,
  );

  if (!savedBanners) {
    return defaultHomeBanners;
  }

  try {
    const parsed = JSON.parse(savedBanners) as BannerItem[];
    return Array.isArray(parsed) && parsed.length > 0
      ? parsed
      : defaultHomeBanners;
  } catch {
    return defaultHomeBanners;
  }
}

function isValidHexColor(value: string) {
  return /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(value);
}

function isValidImageUrl(value: string) {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

function moveBannerItem(
  list: BannerItem[],
  index: number,
  direction: "up" | "down",
) {
  const nextIndex = direction === "up" ? index - 1 : index + 1;

  if (nextIndex < 0 || nextIndex >= list.length) {
    return list;
  }

  const copied = [...list];
  const [item] = copied.splice(index, 1);
  copied.splice(nextIndex, 0, item);
  return copied;
}

export default function AdminDesignPage() {
  const [primaryColor, setPrimaryColor] = useState(getInitialPrimaryColor);
  const [banners, setBanners] = useState<BannerItem[]>(getInitialBanners);
  const [draftBanner, setDraftBanner] = useState(createEmptyBanner());
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    document.documentElement.style.setProperty("--primary-color", primaryColor);
    document.documentElement.style.setProperty("--primary", primaryColor);
  }, [primaryColor]);

  const previewBanner = useMemo<HomeBannerSlide>(
    () => banners[0] ?? defaultHomeBanners[0],
    [banners],
  );

  function savePrimaryColor() {
    if (!isValidHexColor(primaryColor)) {
      setNotice("Màu chủ đạo không hợp lệ. Hãy dùng mã dạng #7a5132.");
      return;
    }

    window.localStorage.setItem(
      APPEARANCE_STORAGE_KEYS.primaryColor,
      primaryColor,
    );
    document.documentElement.style.setProperty("--primary-color", primaryColor);
    document.documentElement.style.setProperty("--primary", primaryColor);
    setNotice("Đã cập nhật màu chủ đạo.");
  }

  function saveBanners(nextBanners: BannerItem[]) {
    setBanners(nextBanners);
    window.localStorage.setItem(
      APPEARANCE_STORAGE_KEYS.homeBanners,
      JSON.stringify(nextBanners),
    );
  }

  function addBanner() {
    const title = draftBanner.title.trim();
    const subtitle = draftBanner.subtitle?.trim() ?? "";
    const imageUrl = draftBanner.imageUrl.trim();

    if (!title || !imageUrl) {
      setNotice("Vui lòng nhập đầy đủ tiêu đề và URL ảnh banner.");
      return;
    }

    if (!isValidImageUrl(imageUrl)) {
      setNotice("URL ảnh không hợp lệ. Chỉ chấp nhận http/https.");
      return;
    }

    if (banners.length >= 6) {
      setNotice("Tối đa 6 banner để giữ hiệu năng hiển thị.");
      return;
    }

    saveBanners([
      ...banners,
      {
        id: `banner-${Date.now()}`,
        title,
        subtitle,
        imageUrl,
      },
    ]);
    setDraftBanner(createEmptyBanner());
    setNotice("Đã thêm banner mới.");
  }

  function resetAppearance() {
    setPrimaryColor(DEFAULT_PRIMARY);
    saveBanners(defaultHomeBanners);
    window.localStorage.setItem(
      APPEARANCE_STORAGE_KEYS.primaryColor,
      DEFAULT_PRIMARY,
    );
    setNotice("Đã khôi phục giao diện mặc định.");
  }

  return (
    <section className="space-y-6">
      <header>
        <p className="text-xs uppercase tracking-[0.2em] text-primary">
          Appearance
        </p>
        <h1 className="text-3xl font-bold">Cấu hình giao diện website</h1>
        <p className="text-sm text-muted-foreground">
          Điều chỉnh màu chủ đạo, quản lý thứ tự banner và xem preview trực tiếp
          ngay trong trang admin.
        </p>
      </header>

      {notice ? (
        <div className="rounded-xl border border-primary/20 bg-[#fff8ef] px-4 py-3 text-sm text-muted-foreground">
          {notice}
        </div>
      ) : null}

      <div className="grid gap-4 xl:grid-cols-[1fr_1fr]">
        <section className="space-y-4 rounded-2xl border border-primary/15 bg-white p-4">
          <h2 className="text-xl font-semibold">Color Picker</h2>
          <p className="text-sm text-muted-foreground">
            Màu này được dùng cho nút bấm, chip và điểm nhấn trên toàn bộ giao
            diện.
          </p>

          <div className="flex flex-wrap items-center gap-3">
            <input
              type="color"
              value={
                isValidHexColor(primaryColor) ? primaryColor : DEFAULT_PRIMARY
              }
              onChange={(event) => setPrimaryColor(event.target.value)}
              className="h-12 w-20 rounded border"
            />
            <input
              type="text"
              value={primaryColor}
              onChange={(event) => setPrimaryColor(event.target.value)}
              className="w-40 rounded-lg border px-3 py-2 text-sm"
              placeholder="#7a5132"
            />
            <button
              type="button"
              onClick={savePrimaryColor}
              className="rounded-full bg-primary px-4 py-2 text-sm text-primary-foreground"
            >
              Áp dụng
            </button>
            <button
              type="button"
              onClick={resetAppearance}
              className="rounded-full border border-primary/30 px-4 py-2 text-sm"
            >
              Khôi phục mặc định
            </button>
          </div>

          <div className="rounded-xl border border-primary/20 bg-[#fff8ef] p-3 text-sm">
            <p className="mb-2 text-xs uppercase tracking-[0.16em] text-muted-foreground">
              Preview
            </p>
            <button
              type="button"
              className="rounded-full px-4 py-2 text-sm text-white"
              style={{
                backgroundColor: isValidHexColor(primaryColor)
                  ? primaryColor
                  : DEFAULT_PRIMARY,
              }}
            >
              Nút hành động chính
            </button>
          </div>
        </section>

        <section className="space-y-4 rounded-2xl border border-primary/15 bg-white p-4">
          <h2 className="text-xl font-semibold">Banner Manager</h2>
          <p className="text-sm text-muted-foreground">
            Cập nhật slide trang chủ bằng tiêu đề, phụ đề và URL ảnh.
          </p>

          <div className="space-y-2 rounded-xl border border-dashed border-primary/30 p-3">
            <input
              type="text"
              value={draftBanner.title}
              onChange={(event) =>
                setDraftBanner((prev) => ({
                  ...prev,
                  title: event.target.value,
                }))
              }
              className="w-full rounded-lg border px-3 py-2 text-sm"
              placeholder="Tiêu đề banner"
            />
            <input
              type="text"
              value={draftBanner.subtitle ?? ""}
              onChange={(event) =>
                setDraftBanner((prev) => ({
                  ...prev,
                  subtitle: event.target.value,
                }))
              }
              className="w-full rounded-lg border px-3 py-2 text-sm"
              placeholder="Phụ đề (không bắt buộc)"
            />
            <input
              type="url"
              value={draftBanner.imageUrl}
              onChange={(event) =>
                setDraftBanner((prev) => ({
                  ...prev,
                  imageUrl: event.target.value,
                }))
              }
              className="w-full rounded-lg border px-3 py-2 text-sm"
              placeholder="https://..."
            />
            <button
              type="button"
              onClick={addBanner}
              className="rounded-full border border-primary/30 px-3 py-1.5 text-sm"
            >
              Thêm banner
            </button>
          </div>

          <div className="space-y-2">
            {banners.map((banner, index) => (
              <article
                key={banner.id}
                className="rounded-xl border border-primary/15 p-3"
              >
                <p className="text-sm font-medium">{banner.title}</p>
                <p className="line-clamp-1 text-xs text-muted-foreground">
                  {banner.subtitle || "Không có phụ đề"}
                </p>
                <p className="line-clamp-1 text-xs text-muted-foreground">
                  {banner.imageUrl}
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      saveBanners(moveBannerItem(banners, index, "up"))
                    }
                    disabled={index === 0}
                    className="rounded-full border px-2 py-1 text-xs disabled:opacity-50"
                  >
                    Lên
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      saveBanners(moveBannerItem(banners, index, "down"))
                    }
                    disabled={index === banners.length - 1}
                    className="rounded-full border px-2 py-1 text-xs disabled:opacity-50"
                  >
                    Xuống
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      saveBanners(
                        banners.filter((item) => item.id !== banner.id),
                      )
                    }
                    className="rounded-full border px-2 py-1 text-xs"
                  >
                    Xóa
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>
      </div>

      <section className="overflow-hidden rounded-2xl border border-primary/20 bg-white">
        <div className="relative h-72">
          <img
            src={previewBanner.imageUrl}
            alt={previewBanner.title}
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black/65 to-black/15" />
          <div className="absolute bottom-5 left-5 max-w-xl text-white">
            <p className="text-xs uppercase tracking-[0.16em]">Hero Preview</p>
            <h3 className="mt-1 text-3xl font-semibold">
              {previewBanner.title}
            </h3>
            {previewBanner.subtitle ? (
              <p className="mt-2 text-sm text-white/90">
                {previewBanner.subtitle}
              </p>
            ) : null}
            <button
              type="button"
              className="mt-3 rounded-full px-4 py-2 text-sm font-medium text-white"
              style={{
                backgroundColor: isValidHexColor(primaryColor)
                  ? primaryColor
                  : DEFAULT_PRIMARY,
              }}
            >
              Xem showroom
            </button>
          </div>
        </div>
      </section>
    </section>
  );
}
