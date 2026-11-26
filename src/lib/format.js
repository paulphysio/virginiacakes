export function formatNaira(amount) {
  try {
    return new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", maximumFractionDigits: 0 }).format(amount || 0);
  } catch {
    return `₦${amount?.toLocaleString?.() ?? amount ?? 0}`;
  }
}
