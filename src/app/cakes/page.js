"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { supabase } from "../../lib/supabaseClient";
import { addToCart } from "../../lib/shop";
import ProductCard, { ProductSkeletons } from "../../components/ProductCard";
import { IconCake, IconSearch } from "../../components/Icons";

const SORTS = [
  { id: "popular", label: "Popular" },
  { id: "price-asc", label: "Price ↑" },
  { id: "price-desc", label: "Price ↓" },
];

export default function CakesPage() {
  const router = useRouter();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("popular");

  useEffect(() => {
    (async () => {
      const { data, error } = await supabase
        .from("products")
        .select("id, name, description, image_url, price_naira, rating, views, is_active")
        .eq("is_active", true)
        .order("views", { ascending: false })
        .limit(24);
      if (!error && data) setProducts(data);
      setLoading(false);
    })();
  }, []);

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = q
      ? products.filter((p) => `${p.name} ${p.description || ""}`.toLowerCase().includes(q))
      : products.slice();
    if (sort === "price-asc") list.sort((a, b) => (a.price_naira || 0) - (b.price_naira || 0));
    if (sort === "price-desc") list.sort((a, b) => (b.price_naira || 0) - (a.price_naira || 0));
    return list;
  }, [products, query, sort]);

  const sortIdx = SORTS.findIndex((s) => s.id === sort);

  return (
    <div className="container" style={{ paddingBottom: 40 }}>
      <header className="page-head">
        <span className="eyebrow is-gold">Fresh from the oven</span>
        <h1>Our <span className="ital">cakes</span></h1>
        <p>Every one baked to order with premium ingredients.</p>
      </header>

      <div className="toolbar">
        <label className="search">
          <IconSearch size={18} />
          <input type="search" placeholder="Search cakes…" value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Search cakes" />
        </label>
        <div className="seg" style={{ "--n": SORTS.length, "--idx": sortIdx }} role="radiogroup" aria-label="Sort cakes">
          <span className="seg-thumb" aria-hidden />
          {SORTS.map((s) => (
            <button key={s.id} type="button" role="radio" aria-checked={sort === s.id} className={sort === s.id ? "is-on" : ""} onClick={() => setSort(s.id)}>
              {s.label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="p-grid"><ProductSkeletons count={8} /></div>
      ) : shown.length ? (
        <div className="p-grid">
          {shown.map((c, i) => (
            <ProductCard key={c.id} product={c} index={i} onOrder={(p) => addToCart(p, { router, next: "/cakes" })} />
          ))}
        </div>
      ) : (
        <div className="card empty">
          <div className="empty-art"><IconCake size={40} /></div>
          <h3>{query ? "No cakes match that" : "The display case is empty"}</h3>
          <p>{query ? "Try a different word, or describe your dream cake to us." : "New bakes are on the way. In the meantime, we can design one just for you."}</p>
          <Link href="/custom-order" className="btn btn-gold">Design a custom cake</Link>
        </div>
      )}
    </div>
  );
}
