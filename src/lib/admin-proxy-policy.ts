type ProtectionReason = "csv-export" | "mutating-admin-api";

interface CsvExportRule {
  type: "csv-export";
  id: string;
  priority: number;
  path: string;
  method: "GET";
  queryKey: string;
  queryValue: string;
  forbiddenCode: "ADMIN_EXPORT_FORBIDDEN";
  forbiddenMessage: string;
}

interface MutatingRule {
  type: "mutating-admin-api";
  id: string;
  priority: number;
  path?: string;
  pathRegex?: RegExp;
  methods: Array<"POST" | "PUT" | "PATCH" | "DELETE">;
  match: "exact" | "prefix" | "regex";
  forbiddenCode: "ADMIN_API_FORBIDDEN";
  forbiddenMessage: string;
}

type ProtectionRule = CsvExportRule | MutatingRule;

interface ProtectionDecision {
  reason: ProtectionReason;
  ruleId: string;
  forbiddenCode: "ADMIN_EXPORT_FORBIDDEN" | "ADMIN_API_FORBIDDEN";
  forbiddenMessage: string;
}

const protectionRules: ProtectionRule[] = [
  {
    id: "inventory-csv-export",
    priority: 100,
    type: "csv-export",
    path: "/api/admin/inventory/logs",
    method: "GET",
    queryKey: "format",
    queryValue: "csv",
    forbiddenCode: "ADMIN_EXPORT_FORBIDDEN",
    forbiddenMessage: "Can quyen admin de xuat CSV",
  },
  {
    id: "inventory-import-post",
    priority: 80,
    type: "mutating-admin-api",
    path: "/api/admin/inventory/import",
    methods: ["POST"],
    match: "exact",
    forbiddenCode: "ADMIN_API_FORBIDDEN",
    forbiddenMessage: "Can quyen admin de truy cap API quan tri",
  },
  {
    id: "variants-collection-post",
    priority: 75,
    type: "mutating-admin-api",
    path: "/api/admin/variants",
    methods: ["POST"],
    match: "exact",
    forbiddenCode: "ADMIN_API_FORBIDDEN",
    forbiddenMessage: "Can quyen admin de truy cap API quan tri",
  },
  {
    id: "variants-item-update-delete",
    priority: 74,
    type: "mutating-admin-api",
    pathRegex: /^\/api\/admin\/variants\/[^/]+$/,
    methods: ["PATCH", "DELETE"],
    match: "regex",
    forbiddenCode: "ADMIN_API_FORBIDDEN",
    forbiddenMessage: "Can quyen admin de truy cap API quan tri",
  },
  {
    id: "orders-payment-patch",
    priority: 70,
    type: "mutating-admin-api",
    pathRegex: /^\/api\/admin\/orders\/[^/]+\/payment$/,
    methods: ["PATCH"],
    match: "regex",
    forbiddenCode: "ADMIN_API_FORBIDDEN",
    forbiddenMessage: "Can quyen admin de truy cap API quan tri",
  },
  {
    id: "orders-status-patch",
    priority: 69,
    type: "mutating-admin-api",
    pathRegex: /^\/api\/admin\/orders\/[^/]+\/status$/,
    methods: ["PATCH"],
    match: "regex",
    forbiddenCode: "ADMIN_API_FORBIDDEN",
    forbiddenMessage: "Can quyen admin de truy cap API quan tri",
  },
  {
    id: "consultations-item-patch",
    priority: 65,
    type: "mutating-admin-api",
    pathRegex: /^\/api\/admin\/consultations\/[^/]+$/,
    methods: ["PATCH"],
    match: "regex",
    forbiddenCode: "ADMIN_API_FORBIDDEN",
    forbiddenMessage: "Can quyen admin de truy cap API quan tri",
  },
];

function matchesMutatingRule(
  rule: MutatingRule,
  pathname: string,
  method: string,
) {
  if (!rule.methods.includes(method as MutatingRule["methods"][number])) {
    return false;
  }

  if (rule.match === "exact") {
    return !!rule.path && pathname === rule.path;
  }

  if (rule.match === "regex") {
    return !!rule.pathRegex && rule.pathRegex.test(pathname);
  }

  if (!rule.path) {
    return false;
  }

  return pathname.startsWith(rule.path);
}

export function getAdminApiProtectionDecision(input: {
  pathname: string;
  method: string;
  searchParams: URLSearchParams;
  enforceMutatingAdminApi: boolean;
}): ProtectionDecision | null {
  const normalizedMethod = input.method.toUpperCase();
  const sortedRules = [...protectionRules].sort(
    (left, right) => right.priority - left.priority,
  );

  for (const rule of sortedRules) {
    if (rule.type === "csv-export") {
      if (
        input.pathname === rule.path &&
        normalizedMethod === rule.method &&
        input.searchParams.get(rule.queryKey) === rule.queryValue
      ) {
        return {
          reason: "csv-export",
          ruleId: rule.id,
          forbiddenCode: rule.forbiddenCode,
          forbiddenMessage: rule.forbiddenMessage,
        };
      }
      continue;
    }

    if (!input.enforceMutatingAdminApi) {
      continue;
    }

    if (matchesMutatingRule(rule, input.pathname, normalizedMethod)) {
      return {
        reason: "mutating-admin-api",
        ruleId: rule.id,
        forbiddenCode: rule.forbiddenCode,
        forbiddenMessage: rule.forbiddenMessage,
      };
    }
  }

  return null;
}

export function getAdminApiProtectionReason(input: {
  pathname: string;
  method: string;
  searchParams: URLSearchParams;
  enforceMutatingAdminApi: boolean;
}): ProtectionReason | null {
  return getAdminApiProtectionDecision(input)?.reason ?? null;
}

export type { ProtectionDecision, ProtectionReason };
