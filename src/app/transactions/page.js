"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { supabase } from "../../lib/supabaseClient";
import { formatNaira } from "../../lib/format";
import { Loader } from "../../components/ProductCard";
import { IconReceipt, IconClose, IconCheckCircle, IconHourglass, IconBox } from "../../components/Icons";

const STATUS_ICON = {
  paid: [<IconCheckCircle key="p" size={20} />, "#E4F5EC", "#BDE6D6"],
  delivered: [<IconCheckCircle key="d" size={20} />, "#E4F5EC", "#BDE6D6"],
  pending: [<IconHourglass key="h" size={20} />, "#FFF1C9", "#F9DE98"],
};

export default function TransactionsPage() {
  const router = useRouter();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadOrders(userId) {
      setLoading(true);
      setError("");
      try {
        const { data, error } = await supabase
          .from("orders")
          .select("id, total_cents, status, created_at")
          .eq("user_id", userId)
          .order("created_at", { ascending: false });
        if (error) throw error;
        setOrders(data || []);
      } catch (e) {
        setError(e?.message || "Unable to load transactions");
      } finally {
        setLoading(false);
      }
    }
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (!user) return router.replace("/login?next=/transactions");
      loadOrders(user.id);
    });
  }, [router]);

  return (
    <div className="container-narrow" style={{ paddingBottom: 40 }}>
      <header className="page-head">
        <span className="eyebrow">History</span>
        <h1>Transactions</h1>
        <p>Your recent payments and orders.</p>
      </header>

      {loading ? (
        <Loader label="Fetching your orders…" />
      ) : error ? (
        <div className="alert alert-error" role="alert"><IconClose size={16} /> {error}</div>
      ) : orders.length === 0 ? (
        <div className="card empty">
          <div className="empty-art"><IconReceipt size={40} /></div>
          <h3>No transactions yet</h3>
          <p>Once you place an order, its payment and status will appear here.</p>
          <Link href="/cakes" className="btn btn-gold">Start an order</Link>
        </div>
      ) : (
        <div className="tx-list">
          {orders.map((o, i) => {
            const [icon, c1, c2] = STATUS_ICON[o.status] || [<IconBox key="b" size={20} />, "#E9E0FA", "#D3C1F3"];
            return (
              <div key={o.id} className="tx-row glass reveal" style={{ "--i": i % 8 }}>
                <span className="jelly-icon" style={{ "--c1": c1, "--c2": c2 }}>{icon}</span>
                <div style={{ minWidth: 0 }}>
                  <strong>Order #{String(o.id).slice(0, 8)}</strong>
                  <small>{new Date(o.created_at).toLocaleString()}</small>
                </div>
                <span className="tx-amount">{formatNaira(Math.round((o.total_cents || 0) / 100))}</span>
                <span className={`status-pill ${o.status}`}>{o.status}</span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
