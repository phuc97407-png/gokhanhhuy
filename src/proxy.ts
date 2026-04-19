import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import {
  ADMIN_EXPORT_COOKIE_NAME,
  verifyAdminExportToken,
} from "@/lib/admin-export-auth";
import { getAdminApiProtectionDecision } from "@/lib/admin-proxy-policy";

export function proxy(request: NextRequest) {
  const protectionDecision = getAdminApiProtectionDecision({
    pathname: request.nextUrl.pathname,
    method: request.method,
    searchParams: request.nextUrl.searchParams,
    enforceMutatingAdminApi:
      process.env.ADMIN_ENFORCE_MUTATING_ADMIN_API === "true",
  });

  if (!protectionDecision) {
    return NextResponse.next();
  }

  const configuredSecret = process.env.ADMIN_EXPORT_SECRET;

  if (!configuredSecret) {
    return NextResponse.json(
      {
        success: false,
        message: "He thong chua cau hinh ADMIN_EXPORT_SECRET",
        code: "ADMIN_EXPORT_SECRET_MISSING",
      },
      { status: 500 },
    );
  }

  const authToken = request.cookies.get(ADMIN_EXPORT_COOKIE_NAME)?.value;

  if (!authToken || !verifyAdminExportToken(authToken, configuredSecret)) {
    return NextResponse.json(
      {
        success: false,
        message: protectionDecision.forbiddenMessage,
        code: protectionDecision.forbiddenCode,
        ruleId: protectionDecision.ruleId,
      },
      { status: 403 },
    );
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/api/admin/:path*"],
};
