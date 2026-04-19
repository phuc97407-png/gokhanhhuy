import { BANK_TRANSFER_CONFIG } from "@/constants/payment";

export function buildVietQrUrl(orderCode: string, amount: number) {
  const { bankId, accountNo, accountName } = BANK_TRANSFER_CONFIG;

  if (!bankId || !accountNo || !accountName) {
    return null;
  }

  const addInfo = encodeURIComponent(`DH ${orderCode}`);
  const accountNameParam = encodeURIComponent(accountName);

  return `https://img.vietqr.io/image/${bankId}-${accountNo}-compact2.png?amount=${Math.max(0, Math.floor(amount))}&addInfo=${addInfo}&accountName=${accountNameParam}`;
}
