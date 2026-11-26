"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "../lib/supabaseClient";
import { addToCart } from "../lib/shop";
import { useTikTokTracking } from "../hooks/useTikTokTracking";
import ProductCard, { ProductSkeletons } from "../components/ProductCard";
import {
  IconArrowLeft, IconArrowRight, IconArrowUpRight, IconAward, IconLeaf, IconSparkle, IconTruck,
  IconStar, IconPencilRuler, IconWhisk, IconShield, IconClock, IconCake, Stars,
} from "../components/Icons";

const STORAGE_BASE = "https://fbjnqxtwwkoxxogtqfzv.supabase.co/storage/v1/object/public/product-images";

const CATEGORIES = [
  { slug: "foil-cake", name: "Foil Cake", note: "Our signature, sealed in shine", image_url: `${STORAGE_BASE}/foil-cakes.jfif` },
  { slug: "bento", name: "Bento", note: "Little boxes, big feelings", image_url: `${STORAGE_BASE}/bento2.jfif` },
  { slug: "cupcakes", name: "Cupcakes", note: "Swirled to order", image_url: `${STORAGE_BASE}/cupcake2.jfif` },
  { slug: "banana-bread", name: "Banana Bread", note: "Moist, warm, honest", image_url: `${STORAGE_BASE}/banana-bread-collections2.jfif` },
  { slug: "food-tray", name: "Food Tray", note: "For the whole table", image_url: `${STORAGE_BASE}/food-tray-collection.jfif` },
];

const FLAVOURS = ["Red Velvet", "Vanilla Bean", "Chocolate Fudge", "Banana Bread", "Foil Cakes", "Bento Boxes", "Cupcakes", "Small Chops", "Waffles", "Food Trays"];

const TESTIMONIALS = [
  { quote: "The most exquisite cake I've ever tasted. Presentation and flavor were flawless.", name: "Charlotte R.", rating: 5 },
  { quote: "Elegant design and delivered perfectly on time. Our guests were impressed.", name: "Daniel A.", rating: 5 },
  { quote: "Refined flavors, not overly sweet, just perfect. Will be ordering again.", name: "Sophia L.", rating: 5 },
];
const QUOTE_MS = 6000;

const PRODUCT_FIELDS = "id, name, description, image_url, price_naira, rating, views, is_active";

export default function Home() {
  const router = useRouter();
  const [featured, setFeatured] = useState([]);
  const [featuredError, setFeaturedError] = useState("");
  const [featuredLoading, setFeaturedLoading] = useState(true);
  const [activeQuote, setActiveQuote] = useState(0);
  const { trackViewContent } = useTikTokTracking();
  const stageRef = useRef(null);
  const shelfRef = useRef(null);

  // Featured products: is_show → isShow → most-viewed active products
  useEffect(() => {
    (async () => {
      setFeaturedLoading(true);
      const { data, error } = await supabase
        .from("products")
        .select(`${PRODUCT_FIELDS}, is_show`)
        .eq("is_show", true)
        .eq("is_active", true)
        .limit(8);
      if (!error && data && data.length) {
        setFeatured(data);
        setFeaturedLoading(false);
        return;
      }
      if (error) console.error("Failed to load featured products:", error);
      const { data: alt, error: altErr } = await supabase
        .from("products")
        .select(PRODUCT_FIELDS)
        .eq("isShow", true)
        .eq("is_active", true)
        .limit(8);
      if (!altErr && alt && alt.length) {
        setFeatured(alt);
        setFeaturedLoading(false);
        return;
      }
      const { data: fallback, error: fbErr } = await supabase
        .from("products")
        .select(PRODUCT_FIELDS)
        .eq("is_active", true)
        .order("views", { ascending: false })
        .limit(8);
      if (fbErr) {
        console.error("Failed to load products fallback:", fbErr);
        setFeaturedError(fbErr.message || "Unable to load products");
        setFeatured([]);
      } else {
        setFeatured(fallback || []);
      }
      setFeaturedLoading(false);
    })();
  }, []);

  // TikTok: ViewContent for each featured product once loaded
  useEffect(() => {
    if (featuredLoading || !featured.length) return;
    featured.forEach((product) => { trackViewContent(product); });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [featuredLoading, featured]);

  useEffect(() => {
    const id = setTimeout(() => setActiveQuote((q) => (q + 1) % TESTIMONIALS.length), QUOTE_MS);
    return () => clearTimeout(id);
  }, [activeQuote]);

  // Hero parallax: the stage pieces drift against the pointer at different depths
  useEffect(() => {
    const el = stageRef.current;
    if (!el || !window.matchMedia("(hover: hover)").matches) return;
    let raf = 0;
    const onMove = (e) => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const r = el.getBoundingClientRect();
        el.style.setProperty("--px", ((e.clientX - r.left) / r.width - 0.5).toFixed(3));
        el.style.setProperty("--py", ((e.clientY - r.top) / r.height - 0.5).toFixed(3));
      });
    };
    const onLeave = () => { el.style.setProperty("--px", 0); el.style.setProperty("--py", 0); };
    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  const scrollShelf = (dir) => {
    const el = shelfRef.current;
    if (!el) return;
    const card = el.firstElementChild;
    const step = card ? card.getBoundingClientRect().width + 24 : el.clientWidth * 0.8;
    el.scrollBy({ left: dir * step, behavior: "smooth" });
  };

  return (
    <div className="home">
      {/* ------------------------------------------------------------ Hero */}
      <section id="home" className="hero">
        <div className="container hero-grid">
          <div className="hero-copy">
            <span className="eyebrow is-gold reveal"><IconAward size={15} /> Winner · Bakers&rsquo; Choice Easter Bake&#8209;Off</span>
            <span className="hero-kicker reveal" style={{ "--i": 1 }}>Virginia&rsquo;s Cakes &amp; Confectionery</span>
            <h1 className="hero-title">
              <span className="line"><span>Irresistibly</span></span>
              <span className="line">
                <span>
                  <span className="piped ital">
                    the best
                    <svg className="squiggle" viewBox="0 0 300 30" preserveAspectRatio="none" aria-hidden>
                      <path d="M4 20 C 40 4, 70 28, 104 14 S 170 2, 200 16 S 262 26, 296 8" />
                    </svg>
                  </span>,
                </span>
              </span>
              <span className="line"><span>baked for you.</span></span>
            </h1>
            <p className="hero-lead reveal" style={{ "--i": 2 }}>
              Handcrafted with premium ingredients and refined artistry. Foil cakes, bentos, cupcakes and
              more — delivered fresh, right on time.
            </p>
            <div className="hero-ctas reveal" style={{ "--i": 3 }}>
              <a href="#cakes" className="btn btn-gold btn-lg">Order now <IconArrowRight size={18} /></a>
              <Link href="/custom-order" className="btn btn-outline btn-lg">Design a custom cake</Link>
            </div>
            <ul className="trust reveal" style={{ "--i": 4 }}>
              <li><span><IconStar size={14} /></span>Trusted by 5k+ celebrants</li>
              <li><span><IconWhisk size={14} /></span>Freshly baked daily</li>
              <li><span><IconShield size={14} /></span>Secure checkout</li>
            </ul>
          </div>

          <div className="stage" ref={stageRef}>
            <div className="stage-halo" aria-hidden />
            <div className="stage-blob">
              <img src="/hero_cake.jpg" alt="A pastel celebration table of Virginia's cakes and treats" />
            </div>
            <div className="stage-ring" aria-hidden>
              <div className="stage-ring-inner" />
              <svg className="ring-text" viewBox="0 0 200 200">
                <defs><path id="ring" d="M100,100 m-78,0 a78,78 0 1,1 156,0 a78,78 0 1,1 -156,0" /></defs>
                <text><textPath href="#ring">Irresistibly the best • Freshly baked • Since day one •</textPath></text>
              </svg>
              <div className="stage-seal"><IconCake size={26} /></div>
            </div>
            <div className="float-card fc-fresh" aria-hidden>
              <span className="live-dot" />
              <div><strong>Baked this morning</strong><small>Out of the oven, into your box</small></div>
            </div>
            <div className="float-card fc-rating" aria-hidden>
              <div className="fc-avatars"><span>C</span><span>D</span><span>S</span></div>
              <div><Stars rating={5} size={13} /><small>5k+ happy celebrants</small></div>
            </div>
            <span className="stage-bubble sb-1" aria-hidden />
            <span className="stage-bubble sb-2" aria-hidden />
            <span className="stage-bubble sb-3" aria-hidden />
          </div>
        </div>
      </section>

      {/* -------------------------------------------------------- Ribbons */}
      <div className="ribbons" aria-hidden>
        <div className="ribbon ribbon-b">
          {[0, 1].map((k) => (
            <div className="ribbon-track" key={k}>{FLAVOURS.map((f) => <span key={f}>{f}</span>)}</div>
          ))}
        </div>
        <div className="ribbon ribbon-a">
          {[0, 1].map((k) => (
            <div className="ribbon-track" key={k}>{FLAVOURS.slice().reverse().map((f) => <span key={f}>{f}</span>)}</div>
          ))}
        </div>
      </div>

      {/* ------------------------------------------------------ Categories */}
      <section className="section">
        <div className="container">
          <div className="shelf-head">
            <div>
              <span className="eyebrow reveal">Shop by category</span>
              <h2 className="reveal" style={{ "--i": 1 }}>Something for <span className="ital">every</span> craving</h2>
              <p className="reveal" style={{ "--i": 2 }}>Explore our full range of indulgent treats — well beyond cakes.</p>
            </div>
            <Link href="/categories" className="btn btn-outline reveal" style={{ "--i": 2 }}>
              All categories <IconArrowRight size={16} />
            </Link>
          </div>
          <div className="cat-bento">
            {CATEGORIES.map((c, i) => (
              <Link key={c.slug} href={`/categories/${c.slug}`} className="cat-tile reveal zoom" style={{ "--i": i }}>
                <img
                  src={c.image_url}
                  alt={c.name}
                  loading="lazy"
                  onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = "/hero_cake.jpg"; }}
                />
                <div className="cat-plate">
                  <div><h3>{c.name}</h3><small>{c.note}</small></div>
                  <span className="cat-arrow"><IconArrowUpRight size={18} /></span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------- Signature */}
      <section id="cakes" className="section" style={{ paddingTop: 0 }}>
        <div className="container">
          <div className="shelf-head">
            <div>
              <span className="eyebrow is-gold reveal">Signature creations</span>
              <h2 className="reveal" style={{ "--i": 1 }}>Handcrafted <span className="ital">masterpieces</span></h2>
              <p className="reveal" style={{ "--i": 2 }}>For life&rsquo;s most precious moments. Tap add, we&rsquo;ll handle the rest.</p>
            </div>
            {featured.length > 1 && (
              <div className="shelf-nav">
                <button className="icon-btn" aria-label="Scroll back" onClick={() => scrollShelf(-1)}><IconArrowLeft size={18} /></button>
                <button className="icon-btn" aria-label="Scroll forward" onClick={() => scrollShelf(1)}><IconArrowRight size={18} /></button>
              </div>
            )}
          </div>

          {featuredLoading ? (
            <div className="shelf"><ProductSkeletons count={4} /></div>
          ) : featured.length === 0 ? (
            <div className="card empty">
              <div className="empty-art"><IconCake size={40} /></div>
              <h3>Fresh bakes coming soon</h3>
              <p>{featuredError ? `We couldn't load the menu: ${featuredError}` : "Our featured cakes are being plated. Check back shortly."}</p>
              <Link href="/custom-order" className="btn btn-gold">Request a custom cake</Link>
            </div>
          ) : (
            <div className="shelf" ref={shelfRef}>
              {featured.map((p, i) => (
                <ProductCard
                  key={p.id}
                  product={p}
                  index={i}
                  tag={i === 0 ? "Bestseller" : undefined}
                  onOrder={(prod) => addToCart(prod, { router, next: "/#cakes" })}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* -------------------------------------------------------- Bespoke */}
      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container">
          <div className="bespoke">
            <div className="collage reveal slide-left">
              <figure className="polaroid polaroid-1">
                <img src="/wedding_cake.jpg" alt="Bespoke tiered cake" loading="lazy" onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = "/hero_cake.jpg"; }} />
                <figcaption>the centrepiece</figcaption>
              </figure>
              <figure className="polaroid polaroid-2">
                <img src="/chocolate_cake.jpg" alt="Chocolate detail work" loading="lazy" onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = "/hero_cake.jpg"; }} />
                <figcaption>the detail</figcaption>
              </figure>
              <figure className="polaroid polaroid-3">
                <img src="/redvelvet.jpg" alt="Red velvet finishing touches" loading="lazy" onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = "/hero_cake.jpg"; }} />
                <figcaption>the finish</figcaption>
              </figure>
            </div>

            <div className="bespoke-copy reveal slide-right">
              <span className="eyebrow">From thought to taste</span>
              <h2>Artistry meets <span className="ital">culinary</span> excellence</h2>
              <p className="lead-text">
                Transform your vision into an edible masterpiece. We collaborate with you to design
                exceptional cakes that become the centrepiece of life&rsquo;s most significant moments.
              </p>

              <div className="expertise">
                <div className="expertise-item">
                  <span className="jelly-icon"><IconAward size={22} /></span>
                  <div><h4>Master craftsmanship</h4><p>Winner · Bakers&rsquo; Choice Easter Bake&#8209;Off Challenge</p></div>
                </div>
                <div className="expertise-item">
                  <span className="jelly-icon" style={{ "--c1": "#FCE1EA", "--c2": "#F6B9CB" }}><IconCake size={22} /></span>
                  <div><h4>Precision engineering</h4><p>Structural integrity meets artistic vision</p></div>
                </div>
                <div className="expertise-item">
                  <span className="jelly-icon" style={{ "--c1": "#E9E0FA", "--c2": "#D3C1F3" }}><IconPencilRuler size={22} /></span>
                  <div><h4>Collaborative design</h4><p>Your concept, refined through expert consultation</p></div>
                </div>
              </div>

              <div className="steps">
                <div className="step"><span className="step-num">1</span><h5>Discovery</h5><p>Your vision, event details and design preferences</p></div>
                <div className="step"><span className="step-num">2</span><h5>Concept</h5><p>Sketches, flavour profiles and structural planning</p></div>
                <div className="step"><span className="step-num">3</span><h5>Creation</h5><p>Meticulous handcrafting with premium ingredients</p></div>
              </div>

              <div className="cta-row">
                <Link href="/custom-order" className="btn btn-primary btn-lg">Begin your commission <IconArrowRight size={18} /></Link>
                <div className="note"><span>Complimentary consultation</span><span>14-day minimum lead time</span></div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------- Features */}
      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container">
          <span className="eyebrow reveal" style={{ display: "table", margin: "0 auto 14px" }}>Why Virginia&rsquo;s</span>
          <h2 className="section-title reveal" style={{ "--i": 1 }}>Made the <span className="ital">slow</span> way</h2>
          <p className="section-sub reveal" style={{ "--i": 2 }}>Every order gets the same care as a competition bake.</p>
          <div className="features-grid">
            <Feature i={0} icon={<IconLeaf size={26} />} c1="#E4F5EC" c2="#BDE6D6" title="Fresh ingredients" text="Only premium, fresh ingredients for impeccable taste." />
            <Feature i={1} icon={<IconSparkle size={26} />} c1="#FCE1EA" c2="#F6B9CB" title="Elegant designs" text="Refined aesthetics with meticulous attention to detail." />
            <Feature i={2} icon={<IconTruck size={26} />} c1="#FFF1C9" c2="#F9DE98" title="On-time delivery" text="Handled with care and delivered on schedule." />
            <Feature i={3} icon={<IconClock size={26} />} c1="#E9E0FA" c2="#D3C1F3" title="Baked to order" text="Balanced flavours, crafted fresh for your date." />
          </div>
        </div>
      </section>

      {/* --------------------------------------------------- Testimonials */}
      <section className="section" style={{ paddingTop: 20 }}>
        <div className="container">
          <div className="quotes glass rim reveal zoom">
            <span className="quote-mark" aria-hidden>&ldquo;</span>
            <div className="quote-stage">
              {TESTIMONIALS.map((t, i) => (
                <figure key={i} className={`quote-slide ${i === activeQuote ? "is-active" : ""}`} aria-hidden={i !== activeQuote}>
                  <Stars rating={t.rating} size={18} />
                  <blockquote className="quote-text">{t.quote}</blockquote>
                  <figcaption className="quote-author">— {t.name}</figcaption>
                </figure>
              ))}
            </div>
            <div className="progress-dots" role="tablist" aria-label="Testimonials">
              {TESTIMONIALS.map((_, i) => (
                <button
                  key={`${i}-${i === activeQuote ? activeQuote : "x"}`}
                  role="tab"
                  aria-selected={i === activeQuote}
                  aria-label={`Show testimonial ${i + 1}`}
                  className={`progress-dot ${i === activeQuote ? "is-active" : ""}`}
                  style={{ "--dur": `${QUOTE_MS}ms` }}
                  onClick={() => setActiveQuote(i)}
                />
              ))}
            </div>
          </div>
        </div>
      </section>

      <MobileDock />
    </div>
  );
}

function Feature({ icon, title, text, c1, c2, i }) {
  return (
    <div className="feature glass rim reveal" style={{ "--i": i }}>
      <span className="jelly-icon" style={{ "--c1": c1, "--c2": c2 }}>{icon}</span>
      <h3>{title}</h3>
      <p>{text}</p>
    </div>
  );
}

// Floating order dock on phones/tablets; appears once the hero CTAs scroll away
function MobileDock() {
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const onScroll = () => setShown(window.scrollY > window.innerHeight * 0.6);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return (
    <div className={`mobile-dock ${shown ? "is-shown" : ""}`}>
      <a href="#cakes" className="btn btn-gold">Order now</a>
      <Link href="/custom-order" className="btn btn-outline">Custom cake</Link>
    </div>
  );
}
