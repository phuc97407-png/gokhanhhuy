import { NextRequest } from "next/server";
import { afterEach, describe, expect, it } from "vitest";
import { createAdminExportToken } from "@/lib/admin-export-auth";
import { proxy } from "./proxy";

const originalAdminExportSecret = process.env.ADMIN_EXPORT_SECRET;
const originalEnforceMutating = process.env.ADMIN_ENFORCE_MUTATING_ADMIN_API;

function setEnv(values: {
  adminExportSecret?: string;
  enforceMutatingAdminApi?: string;
}) {
  if (values.adminExportSecret === undefined) {
    delete process.env.ADMIN_EXPORT_SECRET;
  } else {
    process.env.ADMIN_EXPORT_SECRET = values.adminExportSecret;
  }

  if (values.enforceMutatingAdminApi === undefined) {
    delete process.env.ADMIN_ENFORCE_MUTATING_ADMIN_API;
  } else {
    process.env.ADMIN_ENFORCE_MUTATING_ADMIN_API =
      values.enforceMutatingAdminApi;
  }
}

afterEach(() => {
  if (originalAdminExportSecret === undefined) {
    delete process.env.ADMIN_EXPORT_SECRET;
  } else {
    process.env.ADMIN_EXPORT_SECRET = originalAdminExportSecret;
  }

  if (originalEnforceMutating === undefined) {
    delete process.env.ADMIN_ENFORCE_MUTATING_ADMIN_API;
  } else {
    process.env.ADMIN_ENFORCE_MUTATING_ADMIN_API = originalEnforceMutating;
  }
});

describe("proxy guard", () => {
  it("returns 500 when CSV export requires secret but secret is missing", async () => {
    setEnv({
      adminExportSecret: undefined,
      enforceMutatingAdminApi: "false",
    });

    const request = new NextRequest(
      "http://localhost:3000/api/admin/inventory/logs?format=csv",
      { method: "GET" },
    );

    const response = proxy(request);
    expect(response.status).toBe(500);

    const body = await response.json();
    expect(body.code).toBe("ADMIN_EXPORT_SECRET_MISSING");
  });

  it("returns 403 when CSV export has no auth cookie", async () => {
    setEnv({
      adminExportSecret: "secret_123",
      enforceMutatingAdminApi: "false",
    });

    const request = new NextRequest(
      "http://localhost:3000/api/admin/inventory/logs?format=csv",
      { method: "GET" },
    );

    const response = proxy(request);
    expect(response.status).toBe(403);

    const body = await response.json();
    expect(body.code).toBe("ADMIN_EXPORT_FORBIDDEN");
  });

  it("returns 403 for mutating admin API when enforcement is enabled", async () => {
    setEnv({
      adminExportSecret: "secret_123",
      enforceMutatingAdminApi: "true",
    });

    const request = new NextRequest(
      "http://localhost:3000/api/admin/inventory/import",
      { method: "POST" },
    );

    const response = proxy(request);
    expect(response.status).toBe(403);

    const body = await response.json();
    expect(body.code).toBe("ADMIN_API_FORBIDDEN");
    expect(body.ruleId).toBe("inventory-import-post");
  });

  it("allows protected request when cookie is valid", () => {
    setEnv({
      adminExportSecret: "secret_123",
      enforceMutatingAdminApi: "false",
    });

    const token = createAdminExportToken("secret_123", 60);
    const request = new NextRequest(
      "http://localhost:3000/api/admin/inventory/logs?format=csv",
      {
        method: "GET",
        headers: {
          cookie: `admin_export_auth=${token}`,
        },
      },
    );

    const response = proxy(request);
    expect(response.headers.get("x-middleware-next")).toBe("1");
  });

  it("skips unprotected request", () => {
    setEnv({
      adminExportSecret: "secret_123",
      enforceMutatingAdminApi: "false",
    });

    const request = new NextRequest("http://localhost:3000/api/products", {
      method: "GET",
    });

    const response = proxy(request);
    expect(response.headers.get("x-middleware-next")).toBe("1");
  });
});
