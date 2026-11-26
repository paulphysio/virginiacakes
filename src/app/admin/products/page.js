"use client";

import { useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "../../../lib/supabaseClient";
import { toast } from "../../../lib/toast";
import { Loader } from "../../../components/ProductCard";
import { IconEdit, IconTrash, IconPlus, IconClose } from "../../../components/Icons";

export default function AdminProductsPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [accessToken, setAccessToken] = useState("");
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState("");
  const [editingProduct, setEditingProduct] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const fileRef = useRef(null);
  const [previewUrl, setPreviewUrl] = useState("");

  // Form state
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    price_naira: "",
    category_slug: "",
    rating: "",
    is_active: true,
    is_show: true,
    image_url: "",
  });

  useEffect(() => {
    (async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        router.replace("/login?next=/admin/products");
        return;
      }
      const { data: sessionData } = await supabase.auth.getSession();
      const token = sessionData?.session?.access_token || "";
      if (!token) {
        router.replace("/login?next=/admin/products");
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
      await loadCategories();
      await loadProducts(token, "");
      setLoading(false);
    })();
  }, [router]);

  // Prevent background scroll when modal is open (mobile-safe)
  useEffect(() => {
    if (showAddModal) {
      document?.body?.classList?.add("no-scroll");
    } else {
      document?.body?.classList?.remove("no-scroll");
    }
    return () => document?.body?.classList?.remove("no-scroll");
  }, [showAddModal]);

  // JS fallback for Android: set --app-vh to window.innerHeight when modal opens
  useEffect(() => {
    if (!showAddModal) return;
    const setVH = () => {
      if (typeof window === 'undefined') return;
      const vh = window.innerHeight * 0.01;
      document.documentElement.style.setProperty('--app-vh', `${vh}px`);
    };
    setVH();
    const vv = typeof window !== 'undefined' ? window.visualViewport : null;
    window.addEventListener('resize', setVH);
    window.addEventListener('orientationchange', setVH);
    if (vv) vv.addEventListener('resize', setVH);
    return () => {
      window.removeEventListener('resize', setVH);
      window.removeEventListener('orientationchange', setVH);
      if (vv) vv.removeEventListener('resize', setVH);
      document.documentElement.style.removeProperty('--app-vh');
    };
  }, [showAddModal]);

  async function loadCategories() {
    const { data } = await supabase
      .from("categories")
      .select("slug, name")
      .order("position", { ascending: true });
    setCategories(data || []);
  }

  async function loadProducts(token, searchQuery) {
    try {
      const url = `/api/admin/products?search=${encodeURIComponent(searchQuery)}&limit=100`;
      const res = await fetch(url, {
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store",
      });
      const json = await res.json();
      if (res.ok) {
        setProducts(json.data || []);
      }
    } catch (e) {
      console.error("Failed to load products:", e);
    }
  }

  function handleSearch(e) {
    e.preventDefault();
    loadProducts(accessToken, search);
  }

  function openAddModal() {
    setFormData({
      name: "",
      description: "",
      price_naira: "",
      category_slug: categories[0]?.slug || "",
      rating: "",
      is_active: true,
      is_show: true,
      image_url: "",
    });
    setPreviewUrl("");
    setEditingProduct(null);
    setShowAddModal(true);
  }

  function openEditModal(product) {
    setFormData({
      name: product.name || "",
      description: product.description || "",
      price_naira: product.price_naira || "",
      category_slug: product.category_slug || "",
      rating: product.rating || "",
      is_active: product.is_active !== false,
      is_show: product.is_show !== false,
      image_url: product.image_url || "",
    });
    setPreviewUrl(product.image_url || "");
    setEditingProduct(product);
    setShowAddModal(true);
  }

  function closeModal() {
    setShowAddModal(false);
    setEditingProduct(null);
    setFormData({
      name: "",
      description: "",
      price_naira: "",
      category_slug: "",
      rating: "",
      is_active: true,
      is_show: true,
      image_url: "",
    });
    setPreviewUrl("");
    if (fileRef.current) fileRef.current.value = "";
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!formData.name || !formData.price_naira || !formData.category_slug) {
      toast({ tone: "error", title: "Missing details", message: "Please fill in name, price and category." });
      return;
    }

    setSaving(true);
    try {
      let imageUrl = formData.image_url;
      const file = fileRef.current?.files?.[0];
      if (file) {
        const path = `${Date.now()}-${file.name}`.replace(/\s+/g, "-");
        const { data: up, error: upErr } = await supabase.storage
          .from("product-images")
          .upload(path, file, { upsert: false, contentType: file.type });
        if (upErr) throw upErr;
        const { data: pub } = supabase.storage
          .from("product-images")
          .getPublicUrl(up.path);
        imageUrl = pub?.publicUrl || imageUrl;
      }

      const cat = categories.find((c) => c.slug === formData.category_slug);
      const payload = {
        ...formData,
        image_url: imageUrl,
        category: cat?.name || formData.category_slug,
        type: cat?.name || formData.category_slug,
      };

      if (editingProduct) {
        // Update
        const res = await fetch("/api/admin/products", {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${accessToken}`,
          },
          body: JSON.stringify({ id: editingProduct.id, ...payload }),
        });
        const json = await res.json();
        if (!res.ok) throw new Error(json.error || "Update failed");
        toast({ tone: "success", title: "Product updated" });
      } else {
        // Create
        const res = await fetch("/api/admin/products", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${accessToken}`,
          },
          body: JSON.stringify(payload),
        });
        const json = await res.json();
        if (!res.ok) throw new Error(json.error || "Create failed");
        toast({ tone: "success", title: "Product created" });
      }

      closeModal();
      await loadProducts(accessToken, search);
    } catch (err) {
      console.error(err);
      toast({ tone: "error", title: "Couldn't save product", message: err?.message || "Please try again." });
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(productId, productName) {
    if (!confirm(`Delete "${productName}"? This cannot be undone.`)) return;
    try {
      const res = await fetch(`/api/admin/products?id=${productId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      if (!res.ok) {
        const json = await res.json();
        throw new Error(json.error || "Delete failed");
      }
      toast({ tone: "success", title: "Product deleted" });
      await loadProducts(accessToken, search);
    } catch (err) {
      console.error(err);
      toast({ tone: "error", title: "Couldn't delete product", message: err?.message || "Please try again." });
    }
  }

  function onFileChange(e) {
    const f = e.target.files?.[0];
    if (f) setPreviewUrl(URL.createObjectURL(f));
    else setPreviewUrl(formData.image_url || "");
  }

  if (loading) {
    return <Loader label="Loading products…" />;
  }

  return (
    <>
      <div className="admin-header">
        <h1>Products</h1>
        <button className="btn btn-gold" onClick={openAddModal}><IconPlus size={16} /> Add Product</button>
      </div>

      <div className="admin-section">
        <form onSubmit={handleSearch} className="search-bar">
          <input
            type="text"
            placeholder="Search products by name, description, category..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="search-input"
          />
          <button type="submit" className="btn btn-outline">Search</button>
          <button type="button" className="btn btn-outline" onClick={() => { setSearch(""); loadProducts(accessToken, ""); }}>Clear</button>
        </form>

        <div className="products-grid">
          {products.length === 0 ? (
            <p className="no-data">No products found.</p>
          ) : (
            products.map((product) => (
              <div key={product.id} className="product-card">
                <div className="product-image">
                  {product.image_url ? (
                    <img src={product.image_url} alt={product.name} />
                  ) : (
                    <div className="no-image">No Image</div>
                  )}
                </div>
                <div className="product-info">
                  <h3>{product.name}</h3>
                  <p className="product-category">{product.category}</p>
                  <p className="product-price">₦{(product.price_naira || 0).toLocaleString("en-NG")}</p>
                  <div className="product-badges">
                    {product.is_active ? (
                      <span className="badge badge-success">Active</span>
                    ) : (
                      <span className="badge badge-inactive">Inactive</span>
                    )}
                    {product.is_show && <span className="badge badge-featured">Featured</span>}
                  </div>
                </div>
                <div className="product-actions">
                  <button className="btn-icon btn-edit" onClick={() => openEditModal(product)} title="Edit" aria-label={`Edit ${product.name}`}><IconEdit size={17} /></button>
                  <button className="btn-icon btn-delete" onClick={() => handleDelete(product.id, product.name)} title="Delete" aria-label={`Delete ${product.name}`}><IconTrash size={17} /></button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {showAddModal && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{editingProduct ? "Edit Product" : "Add New Product"}</h2>
              <button type="button" className="modal-close" onClick={closeModal} aria-label="Close"><IconClose size={18} /></button>
            </div>
            <form onSubmit={handleSubmit} className="modal-form">
              <div className="form-group">
                <label>Name *</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label>Description</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows={3}
                />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Price (₦) *</label>
                  <input
                    type="number"
                    min="0"
                    value={formData.price_naira}
                    onChange={(e) => setFormData({ ...formData, price_naira: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Rating (0-5)</label>
                  <input
                    type="number"
                    min="0"
                    max="5"
                    step="0.1"
                    value={formData.rating}
                    onChange={(e) => setFormData({ ...formData, rating: e.target.value })}
                  />
                </div>
              </div>
              <div className="form-group">
                <label>Category *</label>
                <select
                  value={formData.category_slug}
                  onChange={(e) => setFormData({ ...formData, category_slug: e.target.value })}
                  required
                >
                  {categories.map((c) => (
                    <option key={c.slug} value={c.slug}>{c.name}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>Product Image</label>
                <input type="file" accept="image/*" ref={fileRef} onChange={onFileChange} />
                {previewUrl && (
                  <div className="image-preview">
                    <img src={previewUrl} alt="Preview" />
                  </div>
                )}
              </div>
              <div className="form-group">
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    className="toggle"
                    checked={formData.is_active}
                    onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
                  />
                  <span>Active (available for order)</span>
                </label>
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    className="toggle"
                    checked={formData.is_show}
                    onChange={(e) => setFormData({ ...formData, is_show: e.target.checked })}
                  />
                  <span>Featured (show on homepage)</span>
                </label>
              </div>
              <div className="modal-actions">
                <button type="button" className="btn btn-outline" onClick={closeModal}>Cancel</button>
                <button type="submit" className="btn btn-gold" disabled={saving}>
                  {saving ? "Saving..." : editingProduct ? "Update Product" : "Create Product"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
