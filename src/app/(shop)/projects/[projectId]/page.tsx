"use client";

/* eslint-disable @next/next/no-img-element */

import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import {
  ArrowLeft,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Clock,
  MapPin,
  Maximize2,
  Ruler,
  Star,
  User,
  X,
} from "lucide-react";
import { getProjectById, projectShowcase } from "@/constants/projects";

export default function ProjectDetailPage() {
  const params = useParams();
  const projectId = params.projectId as string;
  const project = getProjectById(projectId);
  const [activeImage, setActiveImage] = useState(0);
  const [showLightbox, setShowLightbox] = useState(false);

  if (!project) {
    return (
      <section className="space-y-4 py-20 text-center">
        <h1 className="text-4xl font-semibold">Không tìm thấy dự án</h1>
        <p className="text-muted-foreground">
          Dự án bạn tìm không tồn tại hoặc đã bị xóa.
        </p>
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm text-primary-foreground"
        >
          <ArrowLeft className="size-4" />
          Về trang chủ
        </Link>
      </section>
    );
  }

  const gallery = project.gallery;
  const currentImage = gallery[activeImage];

  return (
    <section className="space-y-8 pb-10">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-sm text-muted-foreground">
        <Link
          href="/"
          className="transition-colors hover:text-primary"
        >
          Trang chủ
        </Link>
        <span>/</span>
        <Link
          href="/#du-an"
          className="transition-colors hover:text-primary"
        >
          Dự án thực tế
        </Link>
        <span>/</span>
        <span className="text-foreground">{project.title}</span>
      </nav>

      {/* Hero */}
      <header className="space-y-4 rounded-3xl border border-primary/15 bg-white/90 p-6 shadow-sm md:p-8">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm text-primary transition-colors hover:text-primary/80"
        >
          <ArrowLeft className="size-4" />
          Quay lại
        </Link>

        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full border border-primary/20 bg-primary/5 px-3 py-1 text-xs font-medium text-primary">
              {project.style}
            </span>
            <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
              <MapPin className="size-3" />
              {project.location}
            </span>
          </div>

          <h1 className="text-4xl font-semibold md:text-5xl">
            {project.title}
          </h1>

          <p className="max-w-3xl text-base leading-relaxed text-muted-foreground">
            {project.description}
          </p>
        </div>

        {/* Quick specs */}
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="flex items-center gap-3 rounded-2xl border border-primary/15 bg-[#fff8ef] p-3">
            <User className="size-5 text-primary" />
            <div>
              <p className="text-xs text-muted-foreground">Khách hàng</p>
              <p className="text-sm font-medium">{project.client}</p>
            </div>
          </div>
          <div className="flex items-center gap-3 rounded-2xl border border-primary/15 bg-[#fff8ef] p-3">
            <Ruler className="size-5 text-primary" />
            <div>
              <p className="text-xs text-muted-foreground">Diện tích</p>
              <p className="text-sm font-medium">{project.area}</p>
            </div>
          </div>
          <div className="flex items-center gap-3 rounded-2xl border border-primary/15 bg-[#fff8ef] p-3">
            <Calendar className="size-5 text-primary" />
            <div>
              <p className="text-xs text-muted-foreground">Hoàn thành</p>
              <p className="text-sm font-medium">{project.completedDate}</p>
            </div>
          </div>
          <div className="flex items-center gap-3 rounded-2xl border border-primary/15 bg-[#fff8ef] p-3">
            <Star className="size-5 text-primary" />
            <div>
              <p className="text-xs text-muted-foreground">Ngân sách</p>
              <p className="text-sm font-medium">{project.budget}</p>
            </div>
          </div>
        </div>
      </header>

      {/* Gallery */}
      <section className="space-y-4 rounded-3xl border border-primary/15 bg-white/90 p-5 shadow-sm md:p-6">
        <h2 className="text-2xl font-semibold">Hình ảnh công trình</h2>

        {/* Main image */}
        <div className="relative overflow-hidden rounded-2xl">
          <img
            src={currentImage.url}
            alt={currentImage.caption}
            className="h-[400px] w-full cursor-pointer object-cover transition-transform duration-500 hover:scale-[1.02] md:h-[500px]"
            onClick={() => setShowLightbox(true)}
          />
          <button
            type="button"
            onClick={() => setShowLightbox(true)}
            className="absolute right-4 top-4 rounded-full bg-black/40 p-2 text-white backdrop-blur-sm transition-colors hover:bg-black/60"
            aria-label="Xem phóng to"
          >
            <Maximize2 className="size-4" />
          </button>
          <p className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent px-4 pb-3 pt-8 text-sm text-white">
            {currentImage.caption}
          </p>
          {/* Nav arrows */}
          <button
            type="button"
            onClick={() =>
              setActiveImage(
                (prev) => (prev - 1 + gallery.length) % gallery.length,
              )
            }
            className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-black/30 p-2 text-white backdrop-blur-sm transition-colors hover:bg-black/50"
            aria-label="Ảnh trước"
          >
            <ChevronLeft className="size-5" />
          </button>
          <button
            type="button"
            onClick={() =>
              setActiveImage((prev) => (prev + 1) % gallery.length)
            }
            className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-black/30 p-2 text-white backdrop-blur-sm transition-colors hover:bg-black/50"
            aria-label="Ảnh sau"
          >
            <ChevronRight className="size-5" />
          </button>
        </div>

        {/* Thumbnails */}
        <div className="flex gap-2 overflow-x-auto pb-1">
          {gallery.map((img, i) => (
            <button
              key={img.url}
              type="button"
              onClick={() => setActiveImage(i)}
              className={`relative shrink-0 overflow-hidden rounded-xl transition-all duration-200 ${
                i === activeImage
                  ? "ring-2 ring-primary ring-offset-2"
                  : "opacity-60 hover:opacity-100"
              }`}
            >
              <img
                src={img.url}
                alt={img.caption}
                className="h-20 w-28 object-cover"
              />
            </button>
          ))}
        </div>
      </section>

      {/* Content grid */}
      <div className="grid gap-6 lg:grid-cols-[1fr_0.4fr]">
        {/* Left - Main content */}
        <div className="space-y-6">
          {/* Highlights */}
          <section className="space-y-4 rounded-3xl border border-primary/15 bg-white/90 p-5 shadow-sm md:p-6">
            <h2 className="text-2xl font-semibold">Điểm nổi bật</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              {project.highlights.map((highlight) => (
                <div
                  key={highlight}
                  className="flex items-start gap-3 rounded-2xl border border-primary/10 bg-[#fff8ef] p-3.5"
                >
                  <span className="mt-0.5 inline-flex size-5 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs text-primary">
                    ✓
                  </span>
                  <p className="text-sm leading-relaxed">{highlight}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Timeline */}
          <section className="space-y-4 rounded-3xl border border-primary/15 bg-white/90 p-5 shadow-sm md:p-6">
            <h2 className="text-2xl font-semibold">Tiến độ thi công</h2>
            <div className="relative space-y-0">
              {project.timeline.map((step, i) => (
                <div key={step.phase} className="relative flex gap-4 pb-6 last:pb-0">
                  {/* Timeline line */}
                  {i < project.timeline.length - 1 && (
                    <div className="absolute left-[15px] top-8 h-[calc(100%-8px)] w-px bg-primary/20" />
                  )}
                  {/* Dot */}
                  <div className="relative z-10 mt-1 flex size-8 shrink-0 items-center justify-center rounded-full border-2 border-primary bg-white text-xs font-bold text-primary">
                    {i + 1}
                  </div>
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-semibold">{step.phase}</h3>
                      <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2 py-0.5 text-xs text-primary">
                        <Clock className="size-3" />
                        {step.duration}
                      </span>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {step.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Testimonial */}
          <section className="rounded-3xl border border-primary/15 bg-[#f6ecdf] p-5 shadow-sm md:p-6">
            <p className="text-xs uppercase tracking-[0.2em] text-primary">
              Phản hồi khách hàng
            </p>
            <blockquote className="mt-3 space-y-3">
              <p className="text-base italic leading-relaxed">
                &ldquo;{project.testimonial.quote}&rdquo;
              </p>
              <footer className="text-sm font-semibold text-primary">
                — {project.testimonial.name}
              </footer>
            </blockquote>
          </section>
        </div>

        {/* Right sidebar */}
        <div className="space-y-6">
          {/* Specs */}
          <section className="space-y-4 rounded-3xl border border-primary/15 bg-white/90 p-5 shadow-sm">
            <h2 className="text-lg font-semibold">Thông số dự án</h2>
            <div className="space-y-2.5">
              {project.specs.map((spec) => (
                <div
                  key={spec.label}
                  className="flex items-center justify-between rounded-xl border border-primary/10 bg-[#fff8ef] px-3 py-2.5"
                >
                  <span className="text-sm text-muted-foreground">
                    {spec.label}
                  </span>
                  <span className="text-sm font-medium">{spec.value}</span>
                </div>
              ))}
            </div>
          </section>

          {/* Materials */}
          <section className="space-y-4 rounded-3xl border border-primary/15 bg-white/90 p-5 shadow-sm">
            <h2 className="text-lg font-semibold">Chất liệu sử dụng</h2>
            <div className="flex flex-wrap gap-2">
              {project.materials.map((mat) => (
                <span
                  key={mat}
                  className="rounded-full border border-primary/20 bg-[#fff8ef] px-3 py-1.5 text-xs"
                >
                  {mat}
                </span>
              ))}
            </div>
          </section>

          {/* CTA */}
          <section className="space-y-3 rounded-3xl border border-primary/20 bg-[#f6ecdf] p-5 shadow-sm">
            <h3 className="text-lg font-semibold">
              Bạn muốn công trình tương tự?
            </h3>
            <p className="text-sm text-muted-foreground">
              Đội ngũ kỹ thuật sẽ tư vấn giải pháp phù hợp không gian và ngân
              sách của bạn.
            </p>
            <Link
              href="/tu-van"
              className="block rounded-full bg-primary px-4 py-2.5 text-center text-sm text-primary-foreground transition-colors hover:brightness-110"
            >
              Nhận tư vấn miễn phí
            </Link>
          </section>
        </div>
      </div>

      {/* Other projects */}
      <section className="space-y-4 rounded-3xl border border-primary/15 bg-white/90 p-5 shadow-sm md:p-6">
        <h2 className="text-2xl font-semibold">Dự án khác</h2>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {projectShowcase
            .filter((p) => p.id !== project.id)
            .map((p) => (
              <Link
                key={p.id}
                href={`/projects/${p.id}`}
                className="group overflow-hidden rounded-2xl border border-primary/15 bg-white transition-all duration-300 hover:-translate-y-1 hover:shadow-lg hover:shadow-primary/10"
              >
                <div className="relative overflow-hidden">
                  <img
                    src={p.image}
                    alt={p.title}
                    className="h-40 w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="space-y-1.5 p-4">
                  <p className="text-xs uppercase tracking-[0.16em] text-muted-foreground">
                    {p.location}
                  </p>
                  <h3 className="font-semibold transition-colors group-hover:text-primary">
                    {p.title}
                  </h3>
                  <p className="line-clamp-2 text-sm text-muted-foreground">
                    {p.summary}
                  </p>
                </div>
              </Link>
            ))}
        </div>
      </section>

      {/* Lightbox */}
      {showLightbox && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4"
          onClick={() => setShowLightbox(false)}
        >
          <button
            type="button"
            onClick={() => setShowLightbox(false)}
            className="absolute right-4 top-4 z-50 rounded-full bg-white/10 p-2 text-white backdrop-blur-sm transition-colors hover:bg-white/20"
            aria-label="Đóng"
          >
            <X className="size-6" />
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setActiveImage(
                (prev) => (prev - 1 + gallery.length) % gallery.length,
              );
            }}
            className="absolute left-4 top-1/2 z-50 -translate-y-1/2 rounded-full bg-white/10 p-3 text-white backdrop-blur-sm transition-colors hover:bg-white/20"
            aria-label="Ảnh trước"
          >
            <ChevronLeft className="size-6" />
          </button>
          <img
            src={currentImage.url}
            alt={currentImage.caption}
            className="max-h-[85vh] max-w-[90vw] rounded-lg object-contain"
            onClick={(e) => e.stopPropagation()}
          />
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setActiveImage((prev) => (prev + 1) % gallery.length);
            }}
            className="absolute right-4 top-1/2 z-50 -translate-y-1/2 rounded-full bg-white/10 p-3 text-white backdrop-blur-sm transition-colors hover:bg-white/20"
            aria-label="Ảnh sau"
          >
            <ChevronRight className="size-6" />
          </button>
          <p className="absolute bottom-6 left-1/2 -translate-x-1/2 rounded-full bg-black/50 px-4 py-2 text-sm text-white backdrop-blur-sm">
            {currentImage.caption} ({activeImage + 1}/{gallery.length})
          </p>
        </div>
      )}
    </section>
  );
}
