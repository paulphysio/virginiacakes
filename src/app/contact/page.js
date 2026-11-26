import Link from "next/link";
import {
  IconPhone, IconMail, IconInstagram, IconTikTok, IconWhatsApp, IconArrowUpRight, IconArrowRight,
  IconTruck, IconClock, IconCard,
} from "../../components/Icons";

export const metadata = {
  title: "Contact — Virginia's Cakes & Confectionery",
};

const WHATSAPP_NUMBER = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "2347083453202";
const WHATSAPP_URL = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent("Hello Virginia Cakes, I would like to place an order.")}`;

const CHANNELS = [
  { href: WHATSAPP_URL, icon: <IconWhatsApp size={24} />, title: "WhatsApp", text: "Orders, quotes & payment proof", cta: "Start a chat", c1: "#E4F5EC", c2: "#BDE6D6", external: true },
  { href: "tel:+2347083453202", icon: <IconPhone size={24} />, title: "Call us", text: "+234 708 345 3202", cta: "Call now", c1: "#FFF1C9", c2: "#F9DE98" },
  { href: "mailto:VirginiasCakes@gmail.com", icon: <IconMail size={24} />, title: "Email", text: "VirginiasCakes@gmail.com", cta: "Write to us", c1: "#FCE1EA", c2: "#F6B9CB" },
  { href: "https://www.instagram.com/virginiascakesandconfectionery?igsh=YWRoY2hsMG1zcmZ1", icon: <IconInstagram size={24} />, title: "Instagram", text: "@virginiascakesandconfectionery", cta: "See our bakes", c1: "#E9E0FA", c2: "#D3C1F3", external: true },
  { href: "https://www.instagram.com/cakegospel?igsh=MWtpZXBjMTVuaHJrZQ==", icon: <IconInstagram size={24} />, title: "Cake Gospel", text: "@cakegospel", cta: "Follow along", c1: "#FCE1EA", c2: "#E886A6", external: true },
  { href: "https://www.tiktok.com/@virginiascakescon?_t=ZS-8ziyyg9eYpV&_r=1", icon: <IconTikTok size={22} />, title: "TikTok", text: "@virginiascakescon", cta: "Watch us bake", c1: "#E4F5EC", c2: "#BFDDF6", external: true },
];

const HOURS = [
  ["Monday – Friday", "8:00 AM – 8:00 PM"],
  ["Saturday", "9:00 AM – 6:00 PM"],
  ["Sunday", "10:00 AM – 4:00 PM"],
];

export default function ContactPage() {
  return (
    <div className="container" style={{ paddingBottom: 40 }}>
      <header className="page-head">
        <span className="eyebrow">Say hello</span>
        <h1>Let&rsquo;s talk <span className="ital">cake</span></h1>
        <p>Questions, quotes or a celebration in the works? Reach us however suits you.</p>
      </header>

      <div className="contact-grid">
        {CHANNELS.map((c, i) => (
          <a
            key={c.title}
            href={c.href}
            className="contact-card glass rim sheen reveal"
            style={{ "--i": i }}
            {...(c.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
          >
            <span className="jelly-icon" style={{ "--c1": c.c1, "--c2": c.c2 }}>{c.icon}</span>
            <h3>{c.title}</h3>
            <p>{c.text}</p>
            <span className="go">{c.cta} <IconArrowUpRight size={16} /></span>
          </a>
        ))}
      </div>

      <section className="section-tight info-grid">
        <div className="card card-pad rim reveal" style={{ display: "grid", gap: 16 }}>
          <div className="group-head">
            <span className="jelly-icon" style={{ "--c1": "#FCE1EA", "--c2": "#F6B9CB" }}><IconCard size={20} /></span>
            <h3>Payment</h3>
          </div>
          <div className="bank-card">
            <div className="bank-card-top">
              <span className="bank-chip" aria-hidden />
              <span className="bank-label">Opay</span>
            </div>
            <span className="bank-label">Account number</span>
            <strong className="bank-number" style={{ display: "block" }}>6423166659</strong>
            <div className="bank-rows">
              <div>
                <span className="bank-label">Account name</span>
                <strong style={{ display: "block" }}>VIRGINIA S CAKES &amp; CONFECTIONERY</strong>
              </div>
            </div>
          </div>
          <p className="muted" style={{ margin: 0 }}>
            After payment, send proof of transfer via WhatsApp for order confirmation, or upload it at checkout.
          </p>
          <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer" className="wa-link">
            <IconWhatsApp size={18} /> Message on WhatsApp
          </a>
        </div>

        <div className="card card-pad rim reveal" style={{ display: "grid", gap: 16, alignContent: "start", "--i": 1 }}>
          <div className="group-head">
            <span className="jelly-icon" style={{ "--c1": "#FFF1C9", "--c2": "#F9DE98" }}><IconClock size={20} /></span>
            <h3>Business hours</h3>
          </div>
          <div>
            {HOURS.map(([d, h]) => (
              <div key={d} className="summary-row" style={{ borderBottom: "1px dashed var(--line-2)", padding: "12px 0" }}>
                <span>{d}</span><span>{h}</span>
              </div>
            ))}
          </div>
          <div className="alert alert-info"><IconClock size={16} /> Orders for same-day delivery should be placed by 2:00 PM.</div>
          <div className="alert alert-info"><IconTruck size={16} /> We deliver across Lagos and surrounding areas.</div>
        </div>
      </section>

      <section className="section-tight">
        <div className="cta-band reveal zoom">
          <div>
            <h2>Ready to order?</h2>
            <p>Browse our handcrafted collection, or start a custom order for your special occasion.</p>
          </div>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <Link href="/categories" className="btn btn-outline" style={{ color: "#FFF4DE", background: "rgba(255,255,255,0.08)", borderColor: "rgba(255,255,255,0.2)" }}>Browse products</Link>
            <Link href="/custom-order" className="btn btn-gold">Custom order <IconArrowRight size={18} /></Link>
          </div>
        </div>
      </section>
    </div>
  );
}
