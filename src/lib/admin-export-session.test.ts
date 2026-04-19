import { describe, expect, it } from "vitest";
import {
  canUseExport,
  formatDurationFromSeconds,
  getSessionBadgeClass,
  getSessionBadgeLabel,
  getSessionBadgeTooltip,
} from "@/lib/admin-export-session";

describe("admin export session helpers", () => {
  it("formats expired duration", () => {
    expect(formatDurationFromSeconds(0)).toBe("đã hết hạn");
  });

  it("formats hour and minute duration", () => {
    expect(formatDurationFromSeconds(3900)).toBe("1 giờ 5 phút");
  });

  it("returns warning badge metadata for near-expiry session", () => {
    expect(getSessionBadgeClass(120)).toBe(
      "border-amber-200 bg-amber-50 text-amber-700",
    );
    expect(getSessionBadgeLabel(120)).toBe("Sắp hết hạn");
    expect(getSessionBadgeTooltip(120)).toContain("5 phút");
  });

  it("returns expired badge metadata", () => {
    expect(getSessionBadgeClass(0)).toBe(
      "border-red-200 bg-red-50 text-red-700",
    );
    expect(getSessionBadgeLabel(0)).toBe("Hết hạn");
    expect(getSessionBadgeTooltip(0)).toContain("hết hạn");
  });

  it("calculates export availability", () => {
    expect(canUseExport(true, 300)).toBe(true);
    expect(canUseExport(true, 0)).toBe(false);
    expect(canUseExport(false, 300)).toBe(false);
  });
});
