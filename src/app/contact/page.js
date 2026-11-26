import Link from "next/link";
import { IconPhone, IconMail, IconInstagram, IconTikTok, IconWhatsApp, IconArrowUpRight, IconArrowRight } from "../../components/Icons";

export const metadata = {
  title: "Contact — Virginia's Cakes & Confectionery",
};

const WHATSAPP_NUMBER = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "";

const CHANNELS = [
  { href: "tel:+2347083453202", icon: <IconPhone size={24} />, title: "Call us", text: "+234 708 345 3202", cta: "Call now", c1: "#FFF1C9", c2: "#F9DE98" },
  { href: "mailto:support@virginiascakes.com", icon: <IconMail size={24} />, title: "Email", text: "support@virginiascakes.com", cta: "Write to us", c1: "#FCE1EA", c2: "#F6B9CB" },
  ...(WHATSAPP_NUMBER
    ? [{ href: `https://wa.me/${WHATSAPP_NUMBER}`, icon: <IconWhatsApp size={24} />, title: "WhatsApp", text: "Quick questions & order updates", cta: "Start a chat", c1: "#E4F5EC", c2: "#BDE6D6", external: true }]
    : []),
  { href: "https://www.instagram.com/virginiascakesandconfectionery?igsh=YWRoY2hsMG1zcmZ1", icon: <IconInstagram size={24} />, title: "Instagram", text: "@virginiascakesandconfectionery", cta: "See our bakes", c1: "#E9E0FA", c2: "#D3C1F3", external: true },
  { href: "https://www.instagram.com/cakegospel?igsh=MWtpZXBjMTVuaHJrZQ==", icon: <IconInstagram size={24} />, title: "Cake Gospel", text: "@cakegospel", cta: "Follow along", c1: "#FCE1EA", c2: "#E886A6", external: true },
  { href: "https://www.tiktok.com/@virginiascakescon?_t=ZS-8ziyyg9eYpV&_r=1", icon: <IconTikTok size={22} />, title: "TikTok", text: "@virginiascakescon", cta: "Watch us bake", c1: "#E4F5EC", c2: "#BFDDF6", external: true },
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

      <section className="section-tight">
        <div className="cta-band reveal zoom">
          <div>
            <h2>Planning something special?</h2>
            <p>Start a custom order and we&rsquo;ll follow up with a quote.</p>
          </div>
          <Link href="/custom-order" className="btn btn-gold btn-lg">Start a custom order <IconArrowRight size={18} /></Link>
        </div>
      </section>
    </div>
  );
}
