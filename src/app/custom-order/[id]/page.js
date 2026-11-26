"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { supabase } from "../../../lib/supabaseClient";
import { formatNaira } from "../../../lib/format";
import { Loader } from "../../../components/ProductCard";
import { IconArrowLeft, IconCake, IconCheckCircle } from "../../../components/Icons";

export default function CustomOrderDetailPage() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!id) return;
    (async () => {
      setLoading(true);
      setError("");
      try {
        const { data, error } = await supabase
          .from("custom_orders")
          .select("*, images:custom_order_images(url)")
          .eq("id", id)
          .single();
        if (error) throw error;
        setOrder(data);
      } catch (e) {
        setError(e?.message || "Unable to load custom order");
      } finally {
        setLoading(false);
      }
    })();
  }, [id]);

  const title = useMemo(() => {
    if (!order) return "Custom Order";
    return `${order.cake_type} · ${order.shape} · ${order.tiers} tier${order.tiers > 1 ? "s" : ""}`;
  }, [order]);

  if (loading) return <Loader label="Fetching your design…" />;

  if (error || !order) {
    return (
      <div className="container-narrow" style={{ paddingBottom: 40 }}>
        <div className="card empty" style={{ marginTop: 30 }}>
          <div className="empty-art"><IconCake size={40} /></div>
          <h3>We couldn&rsquo;t find that order</h3>
          <p>{error || "Order not found"}</p>
          <Link href="/custom-order" className="btn btn-gold">Back to custom orders</Link>
        </div>
      </div>
    );
  }

  const specs = [
    ["Cake type", order.cake_type],
    ["Shape", order.shape],
    ["Tiers", order.tiers],
    ["Servings", order.servings],
    ["Size", order.size],
    ["Flavour", order.flavor],
    ["Filling", order.filling || "—"],
    ["Frosting", order.frosting],
    ["Colours", order.colors || "—"],
    ["Dietary", order.dietary || "—"],
    ["Message", order.message_on_cake || "—"],
    ["Delivery date", order.delivery_date],
    ["Delivery time", order.delivery_time || "—"],
    ["Budget", formatNaira(order.budget_naira)],
  ];

  return (
    <div className="container" style={{ paddingBottom: 40, maxWidth: 1080 }}>
      <header className="page-head">
        <Link href="/custom-order" className="btn btn-ghost btn-sm" style={{ marginBottom: 14 }}>
          <IconArrowLeft size={16} /> New design
        </Link>
        <span className="eyebrow" style={{ display: "table", margin: "0 auto 16px" }}>
          <IconCheckCircle size={15} /> Request received
        </span>
        <h1 style={{ fontSize: "clamp(2rem, 4.4vw, 3.2rem)" }}>{title}</h1>
        <p>Submitted on {new Date(order.created_at).toLocaleString()}. We&rsquo;ll reach out with a quote soon.</p>
      </header>

      <div style={{ display: "grid", gap: 18 }}>
        <section className="card card-pad rim reveal">
          <h3>Specifications</h3>
          <div className="spec-grid">
            {specs.map(([k, v]) => (
              <div className="spec" key={k}><div className="k">{k}</div><div className="v">{v}</div></div>
            ))}
          </div>
          <div className="grid-2" style={{ marginTop: 18 }}>
            <div className="spec"><div className="k">Delivery address</div><div className="v">{order.delivery_address}</div></div>
            {order.notes && <div className="spec"><div className="k">Notes</div><div className="v">{order.notes}</div></div>}
          </div>
        </section>

        <section className="card card-pad rim reveal">
          <h3>Reference images</h3>
          {order.images?.length ? (
            <div className="img-grid">
              {order.images.map((img, i) => (
                <a key={i} href={img.url} target="_blank" rel="noreferrer">
                  <img src={img.url} alt={`Reference ${i + 1}`} />
                </a>
              ))}
            </div>
          ) : (
            <p className="muted" style={{ margin: 0 }}>No reference images provided.</p>
          )}
        </section>
      </div>
    </div>
  );
}
