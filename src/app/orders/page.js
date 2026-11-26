"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { supabase } from "../../lib/supabaseClient";
import { IconBox } from "../../components/Icons";

export default function OrdersPage() {
  const router = useRouter();

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (!user) router.replace("/login?next=/orders");
    });
  }, [router]);

  return (
    <div className="container-narrow" style={{ paddingBottom: 40 }}>
      <header className="page-head">
        <span className="eyebrow">Orders</span>
        <h1>Your orders</h1>
      </header>
      <div className="card empty">
        <div className="empty-art"><IconBox size={40} /></div>
        <h3>No orders yet</h3>
        <p>Your order history lives in Transactions once you&rsquo;ve checked out.</p>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", justifyContent: "center" }}>
          <Link href="/transactions" className="btn btn-outline">Transactions</Link>
          <Link href="/cakes" className="btn btn-gold">Browse cakes</Link>
        </div>
      </div>
    </div>
  );
}
