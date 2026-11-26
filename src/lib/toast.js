// Fire-and-forget notifications rendered by <Toaster /> ("Sugar Island").
// toast({ title, message, image, href, action, tone: "success" | "error" | "info", duration })
export function toast(opts = {}) {
  if (typeof window === "undefined") return;
  try {
    window.dispatchEvent(new CustomEvent("app:toast", { detail: opts }));
  } catch {}
}
