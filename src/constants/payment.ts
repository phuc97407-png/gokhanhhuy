export const PAYMENT_METHODS = ["COD", "BANK_TRANSFER"] as const;

export type PaymentMethod = (typeof PAYMENT_METHODS)[number];

export const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = {
  COD: "COD - Giao hang thu tien",
  BANK_TRANSFER: "Chuyen khoan ngan hang",
};

export const BANK_TRANSFER_CONFIG = {
  bankId: process.env.NEXT_PUBLIC_BANK_ID ?? "970422",
  accountNo: process.env.NEXT_PUBLIC_BANK_ACCOUNT_NO ?? "0000000000",
  accountName: process.env.NEXT_PUBLIC_BANK_ACCOUNT_NAME ?? "GO KHANH HUY",
};
