import { supabase } from "./supabaseClient";
import { addItemByProductId } from "./cart";
import { toast } from "./toast";

// Adds a product to the signed-in user's cart with UI feedback.
// Returns true on success so callers can animate their button.
export async function addToCart(product, { router, next = "/" } = {}) {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    toast({ tone: "info", title: "Sign in to order", message: "We'll bring you right back here." });
    router?.push(`/login?next=${encodeURIComponent(next)}`);
    return false;
  }
  try {
    await addItemByProductId(user.id, product.id, 1);
    try { window.dispatchEvent(new CustomEvent("cart:updated")); } catch {}
    // TikTok: AddToCart + identify (window.tiktokTrack is set up in the root layout; it hashes user data)
    try {
      await window.tiktokTrack?.trackAddToCart(product);
      if (user.email) await window.tiktokTrack?.identify({ email: user.email, phone: user.phone, external_id: user.id });
    } catch (err) {
      console.error("TikTok tracking error:", err);
    }
    toast({
      tone: "success",
      title: "Added to your cart",
      message: product.name || product.title,
      image: product.image_url,
      href: "/cart",
      action: "View",
    });
    return true;
  } catch (e) {
    toast({ tone: "error", title: "Couldn't add that", message: e?.message || "Please try again." });
    return false;
  }
}
