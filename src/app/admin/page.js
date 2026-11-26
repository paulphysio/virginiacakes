"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "../../lib/supabaseClient";
import Link from "next/link";
import { Loader } from "../../components/ProductCard";
import { IconCake, IconBox, IconCheckCircle, IconHourglass, IconCoins, IconFolder, IconCard, IconArrowUpRight } from "../../components/Icons";

export default function AdminDashboard() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [accessToken, setAccessToken] = useState("");
  const [stats, setStats] = useState(null);
  const [recentOrders, setRecentOrders] = useState([]);

  useEffect(() => {
    (async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        router.replace("/login?next=/admin");
        return;
      }
      const { data: sessionData } = await supabase.auth.getSession();
      const token = sessionData?.session?.access_token || "";
      if (!token) {
        router.replace("/login?next=/admin");
        return;
      }
      const res = await fetch("/api/admin/me", {
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store",
      });
      if (!res.ok) {
        router.replace("/login");
        return;
      }
      setAccessToken(token);
      await loadStats(token);
      setLoading(false);
    })();
  }, [router]);

  async function loadStats(token) {
    try {
      const res = await fetch("/api/admin/stats", {
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store",
      });
      const json = await res.json();
      if (res.ok) {
        setStats(json.stats);
        setRecentOrders(json.recentOrders || []);
      }
    } catch (e) {
      console.error("Failed to load stats:", e);
    }
  }

  if (loading) {
    return <Loader label="Loading dashboard…" />;
  }

  const statCards = [
    { label: "Total Products", value: stats?.totalProducts || 0, icon: <IconCake size={22} />, c1: "#FFF1C9", c2: "#F9DE98" },
    { label: "Total Orders", value: stats?.totalOrders || 0, icon: <IconBox size={22} />, c1: "#E9E0FA", c2: "#D3C1F3" },
    { label: "Paid Orders", value: stats?.paidOrders || 0, icon: <IconCheckCircle size={22} />, c1: "#E4F5EC", c2: "#BDE6D6" },
    { label: "Pending Transfers", value: stats?.pendingTransfers || 0, icon: <IconHourglass size={22} />, c1: "#FFF1C9", c2: "#F2B93B" },
    { label: "Total Revenue", value: `₦${(stats?.totalRevenue || 0).toLocaleString("en-NG")}`, icon: <IconCoins size={22} />, c1: "#FCE1EA", c2: "#F6B9CB" },
    { label: "Categories", value: stats?.totalCategories || 0, icon: <IconFolder size={22} />, c1: "#E4F5EC", c2: "#BFDDF6" },
  ];

  return (
    <>
      <div className="admin-header">
        <h1>Dashboard</h1>
        <p>Welcome to your admin panel</p>
      </div>

      <div className="stats-grid">
        {statCards.map((card, i) => (
          <div key={i} className="stat-card" style={{ "--i": i }}>
            <div className="jelly-icon" style={{ "--c1": card.c1, "--c2": card.c2 }}>{card.icon}</div>
            <div className="stat-content">
              <div className="stat-label">{card.label}</div>
              <div className="stat-value">{card.value}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="admin-section">
        <div className="section-header">
          <h2>Quick Actions</h2>
        </div>
        <div className="quick-actions">
          <Link href="/admin/products" className="action-card">
            <span className="jelly-icon"><IconCake size={22} /></span>
            <span className="action-label">Manage Products</span><IconArrowUpRight size={18} />
          </Link>
          <Link href="/admin/transfers" className="action-card">
            <span className="jelly-icon" style={{ "--c1": "#FCE1EA", "--c2": "#F6B9CB" }}><IconCard size={22} /></span>
            <span className="action-label">Approve Transfers</span><IconArrowUpRight size={18} />
          </Link>
          <Link href="/admin/all-orders" className="action-card">
            <span className="jelly-icon" style={{ "--c1": "#E9E0FA", "--c2": "#D3C1F3" }}><IconBox size={22} /></span>
            <span className="action-label">View Orders</span><IconArrowUpRight size={18} />
          </Link>
        </div>
      </div>

      {recentOrders.length > 0 && (
        <div className="admin-section">
          <div className="section-header">
            <h2>Recent Orders</h2>
            <Link href="/admin/all-orders" className="btn btn-outline btn-sm">View All</Link>
          </div>
          <div className="orders-table">
            <table>
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Date</th>
                  <th>Amount</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {recentOrders.map((order) => (
                  <tr key={order.id}>
                    <td><code>{String(order.id).slice(0, 8)}</code></td>
                    <td>{new Date(order.created_at).toLocaleDateString()}</td>
                    <td>₦{((order.total_cents || 0) / 100).toLocaleString("en-NG")}</td>
                    <td><span className={`status-badge status-${order.status}`}>{order.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </>
  );
}
