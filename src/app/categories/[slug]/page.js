"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { supabase } from "../../../lib/supabaseClient";
import { addToCart } from "../../../lib/shop";
import ProductCard, { ProductSkeletons } from "../../../components/ProductCard";
import { IconArrowLeft, IconCake } from "../../../components/Icons";

const CATEGORY_MAP = {
  "custom-cake": { name: "Custom Cake", fallbackImage: "/custom_cake.jpg" },
  "foil-cake": { name: "Foil Cake", fallbackImage: "/redvelvet.jpg" },
  "cupcakes": { name: "Cupcakes", fallbackImage: "/cupcakes.jpg" },
  "bento": { name: "Bento", fallbackImage: "/hero_cake.jpg" },
  "cakelets": { name: "Cakelets", fallbackImage: "/chocolate_cake.jpg" },
  "banana-bread": { name: "Banana Bread", fallbackImage: "/chocolate_cake.jpg" },
  "food-tray": { name: "Food Tray", fallbackImage: "/wedding_cake.jpg" },
  "small-chops": { name: "Small Chops", fallbackImage: "/cupcakes.jpg" },
  "waffle": { name: "Waffle", fallbackImage: "/hero_cake.jpg" },
};

const FIELDS = "id, name, description, image_url, price_naira, rating, views, is_active";

export default function CategoryPage() {
  const params = useParams();
  const router = useRouter();
  const slug = params?.slug;
  const meta = CATEGORY_MAP[slug] || { name: slug?.replace(/-/g, " ") ?? "Category", fallbackImage: "/hero_cake.jpg" };

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!slug) return;
    (async () => {
      setLoading(true);
      // Try common category fields with graceful fallbacks
      const tryQueries = [
        { col: "category_slug", val: slug },
        { col: "category", val: meta.name },
        { col: "type", val: meta.name },
      ];
      let results = [];
      for (const q of tryQueries) {
        const { data, error } = await supabase.from("products").select(FIELDS).eq("is_active", true).eq(q.col, q.val).limit(50);
        if (!error && data && data.length) { results = data; break; }
      }
      // Final fallback: name contains the first keyword
      if (!results.length) {
        const keyword = (meta.name || slug).split(" ")[0];
        const { data } = await supabase.from("products").select(FIELDS).eq("is_active", true).ilike("name", `%${keyword}%`).limit(50);
        if (data) results = data;
      }
      setItems(results || []);
      setLoading(false);
    })();
  }, [slug, meta.name]);

  const count = items.length;

  return (
    <div className="container" style={{ paddingBottom: 40 }}>
      <header className="page-head">
        <Link href="/categories" className="btn btn-ghost btn-sm" style={{ marginBottom: 14 }}>
          <IconArrowLeft size={16} /> All categories
        </Link>
        <h1 style={{ textTransform: "capitalize" }}>{meta.name}</h1>
        <p>
          {loading
            ? "Fetching the freshest bakes…"
            : count
              ? `${count} ${count === 1 ? "treat" : "treats"}, handcrafted and delivered fresh.`
              : "Handcrafted, premium ingredients, delivered fresh."}
        </p>
      </header>

      {loading ? (
        <div className="p-grid"><ProductSkeletons count={4} /></div>
      ) : count ? (
        <div className="p-grid">
          {items.map((c, i) => (
            <ProductCard
              key={c.id}
              product={c}
              index={i}
              fallbackImage={meta.fallbackImage}
              onOrder={(p) => addToCart(p, { router, next: `/categories/${slug}` })}
            />
          ))}
        </div>
      ) : (
        <div className="card empty">
          <div className="empty-art"><IconCake size={40} /></div>
          <h3>The oven&rsquo;s warming up</h3>
          <p>We&rsquo;re updating our {meta.name.toLowerCase()} menu. Check back soon, or tell us exactly what you&rsquo;d like.</p>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap", justifyContent: "center" }}>
            <Link href="/categories" className="btn btn-outline">Browse categories</Link>
            <Link href="/custom-order" className="btn btn-gold">Request custom</Link>
          </div>
        </div>
      )}
    </div>
  );
}
