"use client";

import { useState } from "react";
import { formatNaira } from "../lib/format";
import { IconPlus, IconCheck, Stars, IconSparkle } from "./Icons";

export default function ProductCard({ product, onOrder, fallbackImage = "/chocolate_cake.jpg", index = 0, tag, reveal = true }) {
  const [state, setState] = useState("idle"); // idle | busy | done

  async function handle() {
    if (state === "busy") return;
    setState("busy");
    const ok = await onOrder?.(product);
    if (ok) {
      setState("done");
      setTimeout(() => setState("idle"), 1800);
    } else {
      setState("idle");
    }
  }

  return (
    <article className={`p-card rim sheen ${reveal ? "reveal" : ""}`} style={{ "--i": index % 6 }}>
      <div className="p-media">
        <img
          src={product?.image_url || fallbackImage}
          alt={product?.name || "Cake"}
          loading={index < 4 ? "eager" : "lazy"}
          decoding="async"
          onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = fallbackImage; }}
        />
        {tag && <span className="p-tag"><IconSparkle size={14} /> {tag}</span>}
      </div>
      <div className="p-body">
        <h3 className="p-title">{product?.name}</h3>
        {product?.description && <p className="p-desc">{product.description}</p>}
        <div className="p-meta">
          <Stars rating={product?.rating || 0} />
          {product?.views > 0 && <span>{product.views.toLocaleString()} views</span>}
        </div>
      </div>
      <div className="p-foot">
        <span className="p-price">{product?.price_naira != null ? formatNaira(product.price_naira) : ""}</span>
        <button
          type="button"
          className={`btn btn-gold btn-sm p-add ${state === "done" ? "is-done" : ""}`}
          onClick={handle}
          disabled={state === "busy"}
          aria-label={`Add ${product?.name} to cart`}
        >
          {state === "done" ? <><IconCheck size={16} /> Added</> : state === "busy" ? "Adding…" : <><IconPlus size={16} /> Add</>}
        </button>
      </div>
    </article>
  );
}

export function ProductSkeletons({ count = 4 }) {
  return Array.from({ length: count }).map((_, i) => (
    <div key={i} className="p-skel" aria-hidden>
      <div className="skeleton" />
      <div className="skeleton" />
      <div className="skeleton" />
    </div>
  ));
}

export function Loader({ label = "Loading…" }) {
  return (
    <div className="loader" role="status">
      <div className="loader-dots"><span /><span /><span /></div>
      <span>{label}</span>
    </div>
  );
}
