export interface AdminApiGuardRuleItem {
  id: string;
  label: string;
  endpoint: string;
  methods: string;
  note: string;
}

export const adminApiGuardRules: AdminApiGuardRuleItem[] = [
  {
    id: "inventory-csv-export",
    label: "Xuất CSV kho",
    endpoint: "/api/admin/inventory/logs?format=csv",
    methods: "GET",
    note: "Luôn yêu cầu cookie admin export",
  },
  {
    id: "inventory-import-post",
    label: "Nhập kho",
    endpoint: "/api/admin/inventory/import",
    methods: "POST",
    note: "Chỉ yêu cầu khi bật enforcement mutating API",
  },
  {
    id: "variants-collection-post",
    label: "Tạo biến thể",
    endpoint: "/api/admin/variants",
    methods: "POST",
    note: "Chỉ yêu cầu khi bật enforcement mutating API",
  },
  {
    id: "variants-item-update-delete",
    label: "Sửa/xóa biến thể",
    endpoint: "/api/admin/variants/:variantId",
    methods: "PATCH, DELETE",
    note: "Chỉ yêu cầu khi bật enforcement mutating API",
  },
  {
    id: "orders-payment-patch",
    label: "Xác nhận thanh toán",
    endpoint: "/api/admin/orders/:orderId/payment",
    methods: "PATCH",
    note: "Chỉ yêu cầu khi bật enforcement mutating API",
  },
  {
    id: "orders-status-patch",
    label: "Cập nhật trạng thái đơn",
    endpoint: "/api/admin/orders/:orderId/status",
    methods: "PATCH",
    note: "Chỉ yêu cầu khi bật enforcement mutating API",
  },
  {
    id: "consultations-item-patch",
    label: "Cập nhật tư vấn",
    endpoint: "/api/admin/consultations/:id",
    methods: "PATCH",
    note: "Chỉ yêu cầu khi bật enforcement mutating API",
  },
];

const guardRuleHintById: Record<string, string> = {
  "inventory-csv-export":
    "Rule này bảo vệ hành động xuất CSV kho. Vui lòng xác thực lại quyền export.",
  "inventory-import-post":
    "Rule này bảo vệ endpoint nhập kho khi enforcement mutating API đang bật.",
  "variants-collection-post":
    "Rule này bảo vệ endpoint tạo biến thể khi enforcement mutating API đang bật.",
  "variants-item-update-delete":
    "Rule này bảo vệ endpoint sửa/xóa biến thể khi enforcement mutating API đang bật.",
  "orders-payment-patch":
    "Rule này bảo vệ endpoint xác nhận thanh toán khi enforcement mutating API đang bật.",
  "orders-status-patch":
    "Rule này bảo vệ endpoint cập nhật trạng thái đơn khi enforcement mutating API đang bật.",
};

export function getGuardRuleHint(ruleId?: string | null) {
  if (!ruleId) {
    return null;
  }

  return guardRuleHintById[ruleId] ?? null;
}
