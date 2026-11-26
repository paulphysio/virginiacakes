"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "../../lib/supabaseClient";
import { toast } from "../../lib/toast";
import { Loader } from "../../components/ProductCard";
import { IconCake, IconWhisk, IconSparkle, IconTruck, IconCoins, IconPlus, IconArrowRight, IconClose, IconTrash } from "../../components/Icons";

const CAKE_TYPES = ["Birthday", "Wedding", "Anniversary", "Baby Shower", "Corporate", "Other"];
const SHAPES = ["Round", "Square", "Heart", "Hexagon"];

function Chips({ options, value, onChange, name }) {
  return (
    <div className="chips" role="radiogroup">
      {options.map((o) => (
        <label key={o} className={`chip ${value === o ? "is-on" : ""}`}>
          <input type="radio" name={name} value={o} checked={value === o} onChange={() => onChange(o)} />
          {o}
        </label>
      ))}
    </div>
  );
}

function Group({ icon, title, c1, c2, children, i = 0 }) {
  return (
    <section className="group glass rim reveal" style={{ "--i": i }} aria-label={title}>
      <div className="group-head">
        <span className="jelly-icon" style={{ "--c1": c1, "--c2": c2 }}>{icon}</span>
        <h3>{title}</h3>
      </div>
      {children}
    </section>
  );
}

export default function CustomOrderPage() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  // Form state
  const [cakeType, setCakeType] = useState("Birthday");
  const [shape, setShape] = useState("Round");
  const [tiers, setTiers] = useState(1);
  const [servings, setServings] = useState(12);
  const [size, setSize] = useState("8-inch");
  const [flavor, setFlavor] = useState("Vanilla");
  const [filling, setFilling] = useState("Strawberry");
  const [frosting, setFrosting] = useState("Buttercream");
  const [colors, setColors] = useState("Ivory, Gold");
  const [dietary, setDietary] = useState("");
  const [messageOnCake, setMessageOnCake] = useState("");
  const [deliveryDate, setDeliveryDate] = useState("");
  const [deliveryTime, setDeliveryTime] = useState("");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [budget, setBudget] = useState(0);
  const [notes, setNotes] = useState("");
  const [isPublic, setIsPublic] = useState(true);
  const [refs, setRefs] = useState([""]); // reference image URLs

  // Inspiration gallery
  const [inspirations, setInspirations] = useState([]);
  const [inspoLoading, setInspoLoading] = useState(true);

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (!user) return router.replace("/login?next=/custom-order");
      setUser(user);
      setLoading(false);
    });
  }, [router]);

  useEffect(() => {
    // Load recent public custom orders with images (if tables exist)
    (async () => {
      setInspoLoading(true);
      try {
        const { data, error } = await supabase
          .from("custom_orders")
          .select("id, cake_type, colors, shape, tiers, size, flavor, frosting, created_at, images:custom_order_images(url)")
          .eq("is_public", true)
          .order("created_at", { ascending: false })
          .limit(12);
        if (!error && data) setInspirations(data);
      } finally {
        setInspoLoading(false);
      }
    })();
  }, []);

  function copyInspiration(item) {
    setCakeType(item.cake_type || cakeType);
    setShape(item.shape || shape);
    setTiers(item.tiers || tiers);
    setSize(item.size || size);
    setFlavor(item.flavor || flavor);
    setFrosting(item.frosting || frosting);
    setColors(item.colors || colors);
    const urls = (item.images || []).map((x) => x.url).filter(Boolean);
    if (urls.length) setRefs(urls.slice(0, 4));
    toast({ tone: "info", title: "Design applied", message: "We filled in the details. Tweak anything you like." });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function onSubmit(e) {
    e.preventDefault();
    if (!user) return router.replace("/login?next=/custom-order");
    if (!cakeType || !shape || tiers <= 0 || servings <= 0 || !size || !flavor || !frosting || !deliveryDate || !deliveryAddress) {
      setError("Please fill in all required fields (type, shape, tiers, servings, size, flavor, frosting, delivery date, delivery address).");
      return;
    }
    setSaving(true);
    setError("");
    try {
      const payload = {
        user_id: user.id,
        cake_type: cakeType,
        shape,
        tiers,
        servings,
        size,
        flavor,
        filling,
        frosting,
        colors,
        dietary,
        message_on_cake: messageOnCake,
        delivery_date: deliveryDate,
        delivery_time: deliveryTime || null,
        delivery_address: deliveryAddress,
        budget_naira: budget ? Number(budget) : 0,
        notes,
        is_public: isPublic,
      };

      const { data: order, error: insErr } = await supabase.from("custom_orders").insert(payload).select("id").single();
      if (insErr) throw insErr;

      const images = refs.map((url) => url.trim()).filter(Boolean).slice(0, 6).map((url) => ({ order_id: order.id, url }));
      if (images.length) {
        const { error: imgErr } = await supabase.from("custom_order_images").insert(images);
        if (imgErr) throw imgErr;
      }

      toast({ tone: "success", title: "Custom order submitted", message: "We'll contact you shortly with a quote." });
      router.replace(`/custom-order/${order.id}`);
    } catch (e) {
      setError(e?.message || "Unable to submit custom order");
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <Loader />;

  return (
    <div className="container" style={{ paddingBottom: 40 }}>
      <header className="page-head">
        <span className="eyebrow">Bespoke studio</span>
        <h1>Design your <span className="ital">dream</span> cake</h1>
        <p>Choose your options and share inspiration. We&rsquo;ll craft a quote just for you.</p>
      </header>

      <div className="builder">
        <form className="builder-form" onSubmit={onSubmit}>
          <Group i={0} icon={<IconCake size={20} />} title="The occasion" c1="#FCE1EA" c2="#F6B9CB">
            <div className="field"><span>Cake type</span><Chips name="type" options={CAKE_TYPES} value={cakeType} onChange={setCakeType} /></div>
            <div className="field"><span>Shape</span><Chips name="shape" options={SHAPES} value={shape} onChange={setShape} /></div>
            <div className="grid-3">
              <label className="field"><span>Tiers</span>
                <input type="number" min={1} max={8} value={tiers} onChange={(e) => setTiers(parseInt(e.target.value || "1", 10))} />
              </label>
              <label className="field"><span>Servings</span>
                <input type="number" min={1} max={500} value={servings} onChange={(e) => setServings(parseInt(e.target.value || "1", 10))} />
              </label>
              <label className="field"><span>Size</span>
                <input type="text" value={size} onChange={(e) => setSize(e.target.value)} placeholder="e.g., 8-inch" />
              </label>
            </div>
          </Group>

          <Group i={1} icon={<IconWhisk size={20} />} title="Flavours" c1="#FFF1C9" c2="#F9DE98">
            <div className="grid-3">
              <label className="field"><span>Flavour</span>
                <input type="text" value={flavor} onChange={(e) => setFlavor(e.target.value)} placeholder="Vanilla, Chocolate…" />
              </label>
              <label className="field"><span>Filling</span>
                <input type="text" value={filling} onChange={(e) => setFilling(e.target.value)} placeholder="Strawberry, Caramel…" />
              </label>
              <label className="field"><span>Frosting</span>
                <input type="text" value={frosting} onChange={(e) => setFrosting(e.target.value)} placeholder="Buttercream, Fondant…" />
              </label>
            </div>
            <label className="field"><span>Dietary preferences</span>
              <input type="text" value={dietary} onChange={(e) => setDietary(e.target.value)} placeholder="Gluten-free, nut-free, vegan" />
            </label>
          </Group>

          <Group i={2} icon={<IconSparkle size={20} />} title="Look &amp; feel" c1="#E9E0FA" c2="#D3C1F3">
            <div className="grid-2">
              <label className="field"><span>Colour palette</span>
                <input type="text" value={colors} onChange={(e) => setColors(e.target.value)} placeholder="Ivory, Gold" />
              </label>
              <label className="field"><span>Message on cake</span>
                <input type="text" value={messageOnCake} onChange={(e) => setMessageOnCake(e.target.value)} placeholder="Happy Birthday, …" />
              </label>
            </div>
            <div className="field">
              <span>Reference images (links)</span>
              <div className="ref-list">
                {refs.map((r, i) => (
                  <div key={i} style={{ display: "flex", gap: 8 }}>
                    <input type="url" placeholder="https://…" value={r} onChange={(e) => setRefs((prev) => prev.map((v, idx) => (idx === i ? e.target.value : v)))} />
                    {refs.length > 1 && (
                      <button type="button" className="icon-btn is-danger" style={{ flex: "none", width: 50, height: 50 }} aria-label="Remove link" onClick={() => setRefs((prev) => prev.filter((_, idx) => idx !== i))}>
                        <IconTrash size={16} />
                      </button>
                    )}
                  </div>
                ))}
              </div>
              {refs.length < 6 && (
                <button type="button" className="btn btn-outline btn-sm" style={{ justifySelf: "start" }} onClick={() => setRefs((prev) => [...prev, ""])}>
                  <IconPlus size={14} /> Add another
                </button>
              )}
            </div>
            <label className="toggle-row">
              <span><strong>Inspire others</strong><small>Show this design in our public gallery</small></span>
              <input type="checkbox" className="toggle" checked={isPublic} onChange={(e) => setIsPublic(e.target.checked)} />
            </label>
          </Group>

          <Group i={3} icon={<IconTruck size={20} />} title="Delivery" c1="#E4F5EC" c2="#BDE6D6">
            <div className="grid-2">
              <label className="field"><span>Delivery date *</span>
                <input type="date" value={deliveryDate} onChange={(e) => setDeliveryDate(e.target.value)} required />
              </label>
              <label className="field"><span>Delivery time</span>
                <input type="time" value={deliveryTime} onChange={(e) => setDeliveryTime(e.target.value)} />
              </label>
            </div>
            <label className="field"><span>Delivery address *</span>
              <textarea rows={3} value={deliveryAddress} onChange={(e) => setDeliveryAddress(e.target.value)} placeholder="Street, city, instructions" required />
            </label>
          </Group>

          <Group i={4} icon={<IconCoins size={20} />} title="Budget &amp; notes" c1="#FFF1C9" c2="#F2B93B">
            <label className="field"><span>Budget (₦)</span>
              <input type="number" min={0} value={budget} onChange={(e) => setBudget(parseInt(e.target.value || "0", 10))} />
            </label>
            <label className="field"><span>Additional notes</span>
              <textarea rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Any special instructions" />
            </label>
          </Group>

          {error && <div className="alert alert-error" role="alert"><IconClose size={16} /> {error}</div>}

          <div className="submit-bar">
            <p>Free consultation · 14-day minimum lead time</p>
            <button className="btn btn-gold btn-lg" type="submit" disabled={saving}>
              {saving ? "Submitting…" : <>Submit custom order <IconArrowRight size={18} /></>}
            </button>
          </div>
        </form>

        <aside className="sticky-col">
          <div className="inspo glass rim">
            <div className="inspo-head">
              <h3>Inspiration</h3>
              <span className="muted" style={{ fontSize: 13 }}>{inspoLoading ? "Loading…" : `${inspirations.length} designs`}</span>
            </div>
            {inspoLoading ? (
              <div className="inspo-grid">
                {[0, 1, 2, 3].map((i) => <div key={i} className="skeleton" style={{ aspectRatio: "3 / 4", borderRadius: 20 }} />)}
              </div>
            ) : inspirations.length ? (
              <div className="inspo-grid">
                {inspirations.map((item) => (
                  <div key={item.id} className="inspo-card">
                    <img src={item.images?.[0]?.url || "/custom_cake.jpg"} alt={item.cake_type || "Custom cake"} loading="lazy" onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = "/custom_cake.jpg"; }} />
                    <div className="inspo-body">
                      <span>{item.cake_type} · {item.shape} · {item.tiers} {item.tiers > 1 ? "tiers" : "tier"}</span>
                      <button className="btn btn-sm" type="button" onClick={() => copyInspiration(item)}>Use this design</button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="inspo-empty">Be the first to share a design. Yours could inspire the next celebration.</p>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
