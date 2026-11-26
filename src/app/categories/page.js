"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "../../lib/supabaseClient";
import { IconArrowUpRight } from "../../components/Icons";

// Same image overrides as the homepage (except custom-cake)
const STORAGE_BASE = "https://fbjnqxtwwkoxxogtqfzv.supabase.co/storage/v1/object/public/product-images";
const CATEGORY_IMAGE_OVERRIDES = {
  "foil-cake": `${STORAGE_BASE}/foil-cakes.jfif`,
  "cupcakes": `${STORAGE_BASE}/cupcake2.jfif`,
  "bento": `${STORAGE_BASE}/bento2.jfif`,
  "cakelets": `${STORAGE_BASE}/cakelets-collection.jfif`,
  "banana-bread": `${STORAGE_BASE}/banana-bread-collections2.jfif`,
  "food-tray": `${STORAGE_BASE}/food-tray-collection.jfif`,
  "small-chops": `${STORAGE_BASE}/snack-tray.jfif`,
  "waffle": `${STORAGE_BASE}/waffles-collections.jfif`,
};

const FALLBACK_CATEGORIES = [
  { slug: "custom-cake", name: "Custom Cake", image_url: "/custom_cake.jpg" },
  { slug: "foil-cake", name: "Foil Cake", image_url: CATEGORY_IMAGE_OVERRIDES["foil-cake"] },
  { slug: "cupcakes", name: "Cupcakes", image_url: CATEGORY_IMAGE_OVERRIDES["cupcakes"] },
  { slug: "bento", name: "Bento", image_url: CATEGORY_IMAGE_OVERRIDES["bento"] },
  { slug: "cakelets", name: "Cakelets", image_url: CATEGORY_IMAGE_OVERRIDES["cakelets"] },
  { slug: "banana-bread", name: "Banana Bread", image_url: CATEGORY_IMAGE_OVERRIDES["banana-bread"] },
  { slug: "food-tray", name: "Food Tray", image_url: CATEGORY_IMAGE_OVERRIDES["food-tray"] },
  { slug: "small-chops", name: "Small Chops", image_url: CATEGORY_IMAGE_OVERRIDES["small-chops"] },
  { slug: "waffle", name: "Waffle", image_url: CATEGORY_IMAGE_OVERRIDES["waffle"] },
];

export default function CategoriesPage() {
  const [cats, setCats] = useState(FALLBACK_CATEGORIES);

  useEffect(() => {
    (async () => {
      const { data, error } = await supabase
        .from("categories")
        .select("slug, name, image_url, position")
        .order("position", { ascending: true });
      if (!error && data && data.length) {
        setCats(data.map((c) => ({
          ...c,
          image_url: c.slug === "custom-cake" ? c.image_url || "/custom_cake.jpg" : CATEGORY_IMAGE_OVERRIDES[c.slug] || c.image_url,
        })));
      }
    })();
  }, []);

  return (
    <div className="container" style={{ paddingBottom: 40 }}>
      <header className="page-head">
        <span className="eyebrow">The full menu</span>
        <h1>Explore our <span className="ital">confectioneries</span></h1>
        <p>Browse by category to find exactly what you crave.</p>
      </header>
      <div className="cat-grid">
        {cats.map((c, i) => {
          const href = c.slug === "custom-cake" ? "/custom-order" : `/categories/${c.slug}`;
          return (
            <Link key={c.slug} href={href} className="cat-tile reveal zoom" style={{ "--i": i % 4, minHeight: 320 }}>
              <img
                src={c.image_url || "/hero_cake.jpg"}
                alt={c.name}
                loading="lazy"
                onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = "/hero_cake.jpg"; }}
              />
              <div className="cat-plate">
                <div>
                  <h3>{c.name}</h3>
                  <small>{c.slug === "custom-cake" ? "Designed with you" : "Handcrafted, delivered fresh"}</small>
                </div>
                <span className="cat-arrow"><IconArrowUpRight size={18} /></span>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
