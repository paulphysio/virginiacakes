"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { supabase } from "../../lib/supabaseClient";
import { getCartWithItems, updateItemQuantity, removeItem } from "../../lib/cart";
import { formatNaira } from "../../lib/format";
import { Loader } from "../../components/ProductCard";
import { IconBag, IconMinus, IconPlus, IconTrash, IconArrowRight, IconShield } from "../../components/Icons";

export default function CartPage() {
  const router = useRouter();
  const [userId, setUserId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0);
  const [busyId, setBusyId] = useState(null);

  const load = useCallback(async (uid) => {
    try {
      const { items, total_naira } = await getCartWithItems(uid);
      setItems(items || []);
      setTotal(total_naira || 0);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (!user) return router.replace("/login?next=/cart");
      setUserId(user.id);
      load(user.id);
    });
  }, [router, load]);

  async function onQtyChange(id, qty) {
    if (!userId) return;
    setBusyId(id);
    try {
      await updateItemQuantity(userId, id, qty);
      await load(userId);
      window.dispatchEvent(new CustomEvent("cart:updated"));
    } finally {
      setBusyId(null);
    }
  }

  async function onRemove(id) {
    if (!userId) return;
    setBusyId(id);
    try {
      await removeItem(userId, id);
      await load(userId);
      window.dispatchEvent(new CustomEvent("cart:updated"));
    } finally {
      setBusyId(null);
    }
  }

  const count = items.reduce((n, it) => n + (it.quantity || 0), 0);

  return (
    <div className="container" style={{ paddingBottom: 40 }}>
      <header className="page-head">
        <span className="eyebrow">Your box</span>
        <h1>Your <span className="ital">cart</span></h1>
        {!loading && items.length > 0 && <p>{count} {count === 1 ? "item" : "items"}, ready when you are.</p>}
      </header>

      {loading ? (
        <Loader label="Opening your cart…" />
      ) : items.length === 0 ? (
        <div className="card empty" style={{ maxWidth: 620, margin: "0 auto" }}>
          <div className="empty-art"><IconBag size={40} /></div>
          <h3>Your cart is light as a sponge</h3>
          <p>Nothing in here yet. Let&rsquo;s find you something irresistible.</p>
          <Link href="/cakes" className="btn btn-gold">Browse cakes <IconArrowRight size={16} /></Link>
        </div>
      ) : (
        <div className="split">
          <div className="line-items">
            {items.map((it, i) => {
              const price = it.product?.price_naira || 0;
              return (
                <div key={it.id} className="line-item glass" style={{ animationDelay: `${i * 60}ms`, opacity: busyId === it.id ? 0.6 : 1 }}>
                  <div className="line-item-media">
                    <img src={it.product?.image_url || "/chocolate_cake.jpg"} alt={it.product?.name || "Item"} />
                  </div>
                  <div>
                    <h3>{it.product?.name || "Item"}</h3>
                    <span className="unit">{formatNaira(price)} each</span>
                  </div>
                  <div className="line-item-end">
                    <span className="line-total">{formatNaira(price * it.quantity)}</span>
                    <div className="line-item-controls">
                      <div className="stepper">
                        <button
                          type="button"
                          aria-label="Decrease quantity"
                          disabled={busyId === it.id || it.quantity <= 1}
                          onClick={() => onQtyChange(it.id, Math.max(1, it.quantity - 1))}
                        >
                          <IconMinus size={14} />
                        </button>
                        <output aria-live="polite">{it.quantity}</output>
                        <button type="button" aria-label="Increase quantity" disabled={busyId === it.id} onClick={() => onQtyChange(it.id, it.quantity + 1)}>
                          <IconPlus size={14} />
                        </button>
                      </div>
                      <button type="button" className="icon-btn is-danger" aria-label={`Remove ${it.product?.name || "item"}`} disabled={busyId === it.id} onClick={() => onRemove(it.id)}>
                        <IconTrash size={17} />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <aside className="sticky-col">
            <div className="summary glass rim">
              <h3>Summary</h3>
              {items.map((it) => (
                <div key={it.id} className="summary-row">
                  <span>{it.product?.name} × {it.quantity}</span>
                  <span>{formatNaira((it.product?.price_naira || 0) * it.quantity)}</span>
                </div>
              ))}
              <div className="summary-total"><span>Total</span><span>{formatNaira(total)}</span></div>
              <Link href="/checkout" className="btn btn-gold btn-lg btn-block">Checkout <IconArrowRight size={18} /></Link>
              <p className="summary-note"><IconShield size={14} /> Pay by bank transfer. We confirm every order.</p>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
