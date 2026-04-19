import { describe, expect, it } from "vitest";
import {
  getAdminApiProtectionDecision,
  getAdminApiProtectionReason,
} from "./admin-proxy-policy";

describe("getAdminApiProtectionReason", () => {
  it("protects inventory CSV export route", () => {
    const reason = getAdminApiProtectionReason({
      pathname: "/api/admin/inventory/logs",
      method: "GET",
      searchParams: new URLSearchParams("format=csv"),
      enforceMutatingAdminApi: false,
    });

    expect(reason).toBe("csv-export");

    const decision = getAdminApiProtectionDecision({
      pathname: "/api/admin/inventory/logs",
      method: "GET",
      searchParams: new URLSearchParams("format=csv"),
      enforceMutatingAdminApi: false,
    });

    expect(decision?.forbiddenCode).toBe("ADMIN_EXPORT_FORBIDDEN");
    expect(decision?.ruleId).toBe("inventory-csv-export");
  });

  it("does not protect inventory logs list without csv format", () => {
    const reason = getAdminApiProtectionReason({
      pathname: "/api/admin/inventory/logs",
      method: "GET",
      searchParams: new URLSearchParams(),
      enforceMutatingAdminApi: false,
    });

    expect(reason).toBeNull();
  });

  it("protects mutating admin API when enforcement is enabled", () => {
    const reason = getAdminApiProtectionReason({
      pathname: "/api/admin/variants/abc",
      method: "DELETE",
      searchParams: new URLSearchParams(),
      enforceMutatingAdminApi: true,
    });

    expect(reason).toBe("mutating-admin-api");
  });

  it("skips mutating admin API when enforcement is disabled", () => {
    const reason = getAdminApiProtectionReason({
      pathname: "/api/admin/variants/abc",
      method: "DELETE",
      searchParams: new URLSearchParams(),
      enforceMutatingAdminApi: false,
    });

    expect(reason).toBeNull();
  });

  it("does not protect unknown admin route even when enabled", () => {
    const reason = getAdminApiProtectionReason({
      pathname: "/api/admin/analytics/revenue",
      method: "POST",
      searchParams: new URLSearchParams(),
      enforceMutatingAdminApi: true,
    });

    expect(reason).toBeNull();
  });

  it("protects exact variants collection POST", () => {
    const decision = getAdminApiProtectionDecision({
      pathname: "/api/admin/variants",
      method: "POST",
      searchParams: new URLSearchParams(),
      enforceMutatingAdminApi: true,
    });

    expect(decision?.reason).toBe("mutating-admin-api");
    expect(decision?.ruleId).toBe("variants-collection-post");
  });

  it("protects order status PATCH by detailed route", () => {
    const decision = getAdminApiProtectionDecision({
      pathname: "/api/admin/orders/order_1/status",
      method: "PATCH",
      searchParams: new URLSearchParams(),
      enforceMutatingAdminApi: true,
    });

    expect(decision?.reason).toBe("mutating-admin-api");
    expect(decision?.ruleId).toBe("orders-status-patch");
  });
});
