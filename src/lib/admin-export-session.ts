export function formatDurationFromSeconds(totalSeconds: number) {
  if (totalSeconds <= 0) {
    return "đã hết hạn";
  }

  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);

  if (hours > 0) {
    return `${hours} giờ ${minutes} phút`;
  }

  return `${Math.max(1, minutes)} phút`;
}

export function getSessionBadgeClass(remainingSeconds: number | null) {
  if (remainingSeconds === null || remainingSeconds <= 0) {
    return "border-red-200 bg-red-50 text-red-700";
  }

  if (remainingSeconds <= 5 * 60) {
    return "border-amber-200 bg-amber-50 text-amber-700";
  }

  return "border-green-200 bg-green-50 text-green-700";
}

export function getSessionBadgeLabel(remainingSeconds: number | null) {
  if (remainingSeconds === null || remainingSeconds <= 0) {
    return "Hết hạn";
  }

  if (remainingSeconds <= 5 * 60) {
    return "Sắp hết hạn";
  }

  return "Còn hiệu lực";
}

export function getSessionBadgeTooltip(remainingSeconds: number | null) {
  if (remainingSeconds === null || remainingSeconds <= 0) {
    return "Phiên export đã hết hạn, cần xác thực lại.";
  }

  if (remainingSeconds <= 5 * 60) {
    return "Phiên export sắp hết hạn trong vòng 5 phút tới.";
  }

  return "Phiên export đang hợp lệ.";
}

export function canUseExport(
  exportAuthorized: boolean,
  sessionRemainingSeconds: number | null,
) {
  const isSessionExpired =
    sessionRemainingSeconds !== null && sessionRemainingSeconds <= 0;

  return exportAuthorized && !isSessionExpired;
}
