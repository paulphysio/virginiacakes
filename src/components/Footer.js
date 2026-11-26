"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { IconInstagram, IconTikTok, IconPhone, IconMail, IconArrowUpRight } from "./Icons";

export default function Footer() {
  const pathname = usePathname() || "/";
  if (pathname.startsWith("/admin") || pathname.startsWith("/login")) return null;

  return (
    <footer className="footer">
      <div className="container footer-grid">
        <div className="footer-brand">
          <img src="/logo.png" alt="Virginia's Cakes and Confectionery" className="footer-logo" />
          <p>Handcrafted cakes and confectionery — irresistibly the best, baked fresh for your moments.</p>
          <Link href="/custom-order" className="footer-cta">
            Start a custom order <IconArrowUpRight size={16} />
          </Link>
        </div>
        <div>
          <h4>Explore</h4>
          <ul>
            <li><Link href="/">Home</Link></li>
            <li><Link href="/cakes">Cakes</Link></li>
            <li><Link href="/categories">Categories</Link></li>
            <li><Link href="/custom-order">Custom Orders</Link></li>
            <li><Link href="/about">About Us</Link></li>
          </ul>
        </div>
        <div>
          <h4>Say hello</h4>
          <ul>
            <li><a href="tel:+2347083453202"><IconPhone size={16} /> +234 708 345 3202</a></li>
            <li><a href="mailto:support@virginiascakes.com"><IconMail size={16} /> support@virginiascakes.com</a></li>
            <li><Link href="/contact">Contact page</Link></li>
          </ul>
        </div>
        <div>
          <h4>Follow the sweetness</h4>
          <div className="socials">
            <a href="https://www.instagram.com/virginiascakesandconfectionery?igsh=YWRoY2hsMG1zcmZ1" target="_blank" rel="noopener noreferrer" aria-label="Instagram: virginiascakesandconfectionery"><IconInstagram /></a>
            <a href="https://www.instagram.com/cakegospel?igsh=MWtpZXBjMTVuaHJrZQ==" target="_blank" rel="noopener noreferrer" aria-label="Instagram: cakegospel"><IconInstagram /></a>
            <a href="https://www.tiktok.com/@virginiascakescon?_t=ZS-8ziyyg9eYpV&_r=1" target="_blank" rel="noopener noreferrer" aria-label="TikTok: virginiascakescon"><IconTikTok /></a>
          </div>
        </div>
      </div>
      <div className="container footer-base">
        <span>&copy; {new Date().getFullYear()} Virginia&apos;s Cakes &amp; Confectionery</span>
        <span className="footer-sign">irresistibly the best…</span>
      </div>
    </footer>
  );
}
