"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import { IconGrid, IconCake, IconCard, IconBox } from "../../components/Icons";
import "./admin.css";

const NAV = [
  { href: "/admin", label: "Dashboard", Icon: IconGrid },
  { href: "/admin/products", label: "Products", Icon: IconCake },
  { href: "/admin/transfers", label: "Transfers", Icon: IconCard },
  { href: "/admin/all-orders", label: "Orders", Icon: IconBox },
];

export default function AdminLayout({ children }) {
  const pathname = usePathname();
  const activeIdx = Math.max(0, NAV.findIndex((n) => n.href === pathname));

  return (
    <section className="admin-shell">
      <aside className="admin-sidebar">
        <div className="admin-sidebar-header">
          <span className="eyebrow is-gold">Studio</span>
          <h2>Admin</h2>
        </div>
        <nav className="admin-nav" style={{ "--idx": activeIdx, "--n": NAV.length }}>
          <span className="admin-nav-thumb" aria-hidden style={{ opacity: NAV.some((n) => n.href === pathname) ? 1 : 0 }} />
          {NAV.map(({ href, label, Icon }) => (
            <Link key={href} href={href} className={`admin-nav-item ${pathname === href ? "active" : ""}`}>
              <Icon size={20} />
              <span>{label}</span>
            </Link>
          ))}
        </nav>
      </aside>
      <div className="admin-main">{children}</div>
    </section>
  );
}
