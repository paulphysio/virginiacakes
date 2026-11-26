"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "../../../lib/supabaseClient";
import { toast } from "../../../lib/toast";
import { Loader } from "../../../components/ProductCard";
import { IconChevronDown } from "../../../components/Icons";

export default function AdminAllOrdersPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [accessToken, setAccessToken] = useState("");
  const [orders, setOrders] = useState([]);
  const [statusFilter, setStatusFilter] = useState("");
  const [expandedOrder, setExpandedOrder] = useState(null);

  useEffect(() => {
    (async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        router.replace("/login?next=/admin/all-orders");
        return;
      }
      const { data: sessionData } = await supabase.auth.getSession();
      const token = sessionData?.session?.access_token || "";
      if (!token) {
        router.replace("/login?next=/admin/all-orders");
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
      await loadOrders(token, "");
      setLoading(false);
    })();
  }, [router]);

  async function loadOrders(token, status) {
    try {
      const url = `/api/admin/orders?status=${status}&limit=100`;
      const res = await fetch(url, {
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store",
      });
      const json = await res.json();
      if (res.ok) {
        setOrders(json.data || []);
      }
    } catch (e) {
      console.error("Failed to load orders:", e);
    }
  }

  async function updateOrderStatus(orderId, newStatus) {
    if (!confirm(`Change order status to "${newStatus}"?`)) return;
    try {
      const res = await fetch("/api/admin/orders", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({ id: orderId, status: newStatus }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Update failed");
      toast({ tone: "success", title: "Order status updated" });
      await loadOrders(accessToken, statusFilter);
    } catch (err) {
      console.error(err);
      toast({ tone: "error", title: "Couldn't update status", message: err?.message || "Please try again." });
    }
  }

  function handleFilterChange(status) {
    setStatusFilter(status);
    loadOrders(accessToken, status);
  }

  function toggleExpand(orderId) {
    setExpandedOrder(expandedOrder === orderId ? null : orderId);
  }

  if (loading) {
    return <Loader label="Loading orders…" />;
  }

  return (
    <>
      <div className="admin-header">
        <div>
          <h1>Orders</h1>
          <p>Manage all customer orders</p>
        </div>
      </div>

      <div className="admin-section">
        <div className="filter-bar">
          <button
            className={`filter-btn ${statusFilter === "" ? "active" : ""}`}
            onClick={() => handleFilterChange("")}
          >
            All Orders
          </button>
          <button
            className={`filter-btn ${statusFilter === "paid" ? "active" : ""}`}
            onClick={() => handleFilterChange("paid")}
          >
            Paid
          </button>
          <button
            className={`filter-btn ${statusFilter === "pending" ? "active" : ""}`}
            onClick={() => handleFilterChange("pending")}
          >
            Pending
          </button>
          <button
            className={`filter-btn ${statusFilter === "processing" ? "active" : ""}`}
            onClick={() => handleFilterChange("processing")}
          >
            Processing
          </button>
          <button
            className={`filter-btn ${statusFilter === "shipped" ? "active" : ""}`}
            onClick={() => handleFilterChange("shipped")}
          >
            Shipped
          </button>
          <button
            className={`filter-btn ${statusFilter === "delivered" ? "active" : ""}`}
            onClick={() => handleFilterChange("delivered")}
          >
            Delivered
          </button>
        </div>

        {orders.length === 0 ? (
          <p className="no-data">No orders found.</p>
        ) : (
          <div className="orders-list">
            {orders.map((order) => {
              const isExpanded = expandedOrder === order.id;
              const items = order.order_items || [];
              const totalNaira = (order.total_cents || 0) / 100;
              return (
                <div key={order.id} className="order-card">
                  <div className="order-header" onClick={() => toggleExpand(order.id)}>
                    <div className="order-id">
                      <strong>Order #{String(order.id).slice(0, 8)}</strong>
                      <span className="order-date">{new Date(order.created_at).toLocaleString()}</span>
                    </div>
                    <div className="order-summary">
                      <span className="order-total">₦{totalNaira.toLocaleString("en-NG")}</span>
                      <span className={`status-badge status-${order.status}`}>{order.status}</span>
                    </div>
                    <button type="button" className={`expand-btn ${isExpanded ? "is-open" : ""}`} aria-label={isExpanded ? "Collapse order" : "Expand order"} aria-expanded={isExpanded}><IconChevronDown size={18} /></button>
                  </div>

                  {isExpanded && (
                    <div className="order-details">
                      <div className="order-items">
                        <h4>Items ({items.length})</h4>
                        <div className="items-grid">
                          {items.map((item, idx) => (
                            <div key={idx} className="item-row">
                              {item.product?.image_url && (
                                <div className="item-image">
                                  <img src={item.product.image_url} alt={item.product.name} />
                                </div>
                              )}
                              <div className="item-info">
                                <div className="item-name">{item.product?.name || "Unknown Product"}</div>
                                <div className="item-meta">
                                  Qty: {item.quantity} × ₦{((item.unit_price_cents || 0) / 100).toLocaleString("en-NG")}
                                </div>
                              </div>
                              <div className="item-subtotal">
                                ₦{(((item.unit_price_cents || 0) * item.quantity) / 100).toLocaleString("en-NG")}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="order-actions">
                        <h4>Change Status</h4>
                        <div className="status-buttons">
                          <button className="btn-status btn-pending" onClick={() => updateOrderStatus(order.id, "pending")}>Pending</button>
                          <button className="btn-status btn-processing" onClick={() => updateOrderStatus(order.id, "processing")}>Processing</button>
                          <button className="btn-status btn-shipped" onClick={() => updateOrderStatus(order.id, "shipped")}>Shipped</button>
                          <button className="btn-status btn-delivered" onClick={() => updateOrderStatus(order.id, "delivered")}>Delivered</button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </>
  );
}
