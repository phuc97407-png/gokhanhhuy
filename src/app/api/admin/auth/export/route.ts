import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { z } from "zod";
import {
  ADMIN_EXPORT_COOKIE_NAME,
  createAdminExportToken,
  getAdminExportTokenExpiresAt,
  verifyAdminExportToken,
} from "@/lib/admin-export-auth";

const exportAuthSchema = z.object({
  secret: z.string().min(1, "Vui lòng nhập khóa admin"),
});

function getExportAuthTtlSeconds() {
  const configuredTtl = process.env.ADMIN_EXPORT_TTL_SECONDS;

  if (configuredTtl) {
    const parsed = Number(configuredTtl);
    if (Number.isFinite(parsed) && parsed > 0) {
      return Math.floor(parsed);
    }
  }

  return process.env.NODE_ENV === "production" ? 60 * 60 * 2 : 60 * 15;
}

export async function GET() {
  const configuredSecret = process.env.ADMIN_EXPORT_SECRET;
  if (!configuredSecret) {
    return NextResponse.json({
      success: false,
      authorized: false,
      message: "Hệ thống chưa cấu hình ADMIN_EXPORT_SECRET",
      code: "ADMIN_EXPORT_SECRET_MISSING",
    });
  }

  const cookieStore = await cookies();
  const authToken = cookieStore.get(ADMIN_EXPORT_COOKIE_NAME)?.value;
  const authorized =
    !!authToken && verifyAdminExportToken(authToken, configuredSecret);

  const expiresAtMs =
    authorized && authToken ? getAdminExportTokenExpiresAt(authToken) : null;
  const expiresInSeconds =
    expiresAtMs && expiresAtMs > Date.now()
      ? Math.floor((expiresAtMs - Date.now()) / 1000)
      : null;

  return NextResponse.json({
    success: true,
    authorized,
    expiresAt: expiresAtMs ? new Date(expiresAtMs).toISOString() : null,
    expiresInSeconds,
  });
}

export async function POST(request: Request) {
  const configuredSecret = process.env.ADMIN_EXPORT_SECRET;

  if (!configuredSecret) {
    return NextResponse.json(
      {
        success: false,
        message: "Hệ thống chưa cấu hình ADMIN_EXPORT_SECRET",
      },
      { status: 500 },
    );
  }

  try {
    const json = await request.json();
    const parsed = exportAuthSchema.parse(json);

    if (parsed.secret !== configuredSecret) {
      return NextResponse.json(
        {
          success: false,
          message: "Khóa admin không đúng",
        },
        { status: 401 },
      );
    }

    const exportAuthTtlSeconds = getExportAuthTtlSeconds();
    const token = createAdminExportToken(
      configuredSecret,
      exportAuthTtlSeconds,
    );
    const expiresAt = new Date(
      Date.now() + exportAuthTtlSeconds * 1000,
    ).toISOString();

    const response = NextResponse.json({
      success: true,
      authorized: true,
      expiresAt,
      expiresInSeconds: exportAuthTtlSeconds,
    });
    response.cookies.set({
      name: ADMIN_EXPORT_COOKIE_NAME,
      value: token,
      httpOnly: true,
      sameSite: "strict",
      secure: process.env.NODE_ENV === "production",
      maxAge: exportAuthTtlSeconds,
      path: "/api/admin",
    });

    return response;
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        {
          success: false,
          message: error.issues[0]?.message ?? "Dữ liệu không hợp lệ",
        },
        { status: 400 },
      );
    }

    return NextResponse.json(
      { success: false, message: "Không thể xác thực quyền export" },
      { status: 500 },
    );
  }
}

export async function DELETE() {
  const response = NextResponse.json({ success: true });
  response.cookies.set({
    name: ADMIN_EXPORT_COOKIE_NAME,
    value: "",
    maxAge: 0,
    path: "/api/admin",
  });

  return response;
}
