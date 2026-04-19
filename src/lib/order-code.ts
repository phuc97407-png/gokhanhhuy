export function generateOrderCode() {
  const now = new Date();
  const y = now.getFullYear().toString().slice(-2);
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  const time =
    `${now.getHours()}${now.getMinutes()}${now.getSeconds()}`.padStart(6, "0");
  const random = Math.floor(Math.random() * 900 + 100);

  return `OD${y}${m}${d}${time}${random}`;
}
