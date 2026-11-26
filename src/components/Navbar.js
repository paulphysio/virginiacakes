"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import { supabase } from "../lib/supabaseClient";
import { getCartCount } from "../lib/cart";
import { IconBag, IconUser, IconArrowUpRight, IconLogout, IconReceipt, IconGrid } from "./Icons";

const useIsoLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

const LINKS = [
  { href: "/", label: "Home" },
  { href: "/cakes", label: "Cakes" },
  { href: "/categories", label: "Categories" },
  { href: "/custom-order", label: "Custom Orders" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [cartCount, setCartCount] = useState(0);
  const [bump, setBump] = useState(0);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [authReady, setAuthReady] = useState(false);
  const [pill, setPill] = useState({ x: 0, w: 0, visible: false });
  const linksRef = useRef(null);
  const profileRef = useRef(null);
  const router = useRouter();
  const pathname = usePathname() || "/";

  const links = isAdmin ? [...LINKS, { href: "/admin", label: "Admin" }] : LINKS;
  const isActive = useCallback(
    (href) => (href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(href + "/")),
    [pathname]
  );

  // Glass gets denser once the page scrolls under it
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Liquid indicator that glides between links
  const moveTo = useCallback((el) => {
    const wrap = linksRef.current;
    if (!wrap || !el) return setPill((p) => ({ ...p, visible: false }));
    const r = el.getBoundingClientRect();
    const pr = wrap.getBoundingClientRect();
    setPill({ x: r.left - pr.left, w: r.width, visible: true });
  }, []);
  const moveToActive = useCallback(() => {
    moveTo(linksRef.current?.querySelector("[data-active='true']"));
  }, [moveTo]);

  useIsoLayoutEffect(() => { moveToActive(); }, [pathname, isAdmin, moveToActive]);
  useEffect(() => {
    window.addEventListener("resize", moveToActive);
    document.fonts?.ready?.then(moveToActive).catch(() => {});
    return () => window.removeEventListener("resize", moveToActive);
  }, [moveToActive]);

  useEffect(() => {
    let mounted = true;

    async function loadCount(userId) {
      try {
        const count = await getCartCount(userId);
        if (mounted) setCartCount(count || 0);
      } catch {}
    }

    async function checkAdmin(token) {
      try {
        if (!token) { if (mounted) setIsAdmin(false); return; }
        const res = await fetch("/api/admin/me", { headers: { Authorization: `Bearer ${token}` }, cache: "no-store" });
        if (mounted) setIsAdmin(res.ok);
      } catch {
        if (mounted) setIsAdmin(false);
      }
    }

    (async () => {
      try {
        const [{ data: userRes }, { data: sessionData }] = await Promise.all([
          supabase.auth.getUser(),
          supabase.auth.getSession(),
        ]);
        const user = userRes?.user || null;
        const token = sessionData?.session?.access_token || "";
        if (!user) {
          if (mounted) { setIsLoggedIn(false); setIsAdmin(false); setCartCount(0); }
        } else {
          if (mounted) setIsLoggedIn(true);
          await Promise.all([loadCount(user.id), checkAdmin(token)]);
        }
      } finally {
        if (mounted) setAuthReady(true);
      }
    })();

    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      const hasSession = !!session;
      setIsLoggedIn(hasSession);
      if (!hasSession) {
        setIsAdmin(false);
        setCartCount(0);
      } else {
        if (session?.user?.id) loadCount(session.user.id);
        checkAdmin(session?.access_token || "");
      }
    });

    const onCartUpdated = async () => {
      setBump((b) => b + 1);
      const { data: { user } } = await supabase.auth.getUser();
      if (user) loadCount(user.id);
    };
    window.addEventListener("cart:updated", onCartUpdated);

    return () => {
      mounted = false;
      try { sub.subscription.unsubscribe(); } catch {}
      window.removeEventListener("cart:updated", onCartUpdated);
    };
  }, []);

  useEffect(() => {
    document.body.classList.toggle("no-scroll", mobileOpen);
    return () => document.body.classList.remove("no-scroll");
  }, [mobileOpen]);

  // Close menus on navigation, refresh the cart count
  useEffect(() => {
    setMobileOpen(false);
    setMenuOpen(false);
    (async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) { setCartCount(0); return; }
        const count = await getCartCount(user.id);
        setCartCount(count || 0);
      } catch {}
    })();
  }, [pathname]);

  // Dismiss the account menu on outside click / Escape
  useEffect(() => {
    if (!menuOpen && !mobileOpen) return;
    const onDown = (e) => {
      if (menuOpen && profileRef.current && !profileRef.current.contains(e.target)) setMenuOpen(false);
    };
    const onKey = (e) => {
      if (e.key === "Escape") { setMenuOpen(false); setMobileOpen(false); }
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [menuOpen, mobileOpen]);

  async function signOut() {
    try {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
    } catch (err) {
      console.error("Sign out failed:", err);
    } finally {
      setMenuOpen(false);
      setIsLoggedIn(false);
      setIsAdmin(false);
      setCartCount(0);
      try { router.replace("/"); router.refresh(); } catch {}
      setTimeout(() => { window.location.href = "/"; }, 50);
    }
  }

  return (
    <>
      <header className={`nav ${scrolled ? "is-scrolled" : ""} ${mobileOpen ? "is-sheet-open" : ""}`}>
        <div className="nav-capsule">
          <Link href="/" className="nav-logo" aria-label="Virginia's Cakes and Confectionery — home">
            <img src="/logo.png" alt="Virginia's Cakes and Confectionery" />
          </Link>

          <nav className="nav-links" ref={linksRef} onMouseLeave={moveToActive} aria-label="Primary">
            <span
              className="nav-pill"
              aria-hidden
              style={{ transform: `translateX(${pill.x}px)`, width: pill.w, opacity: pill.visible ? 1 : 0 }}
            />
            {links.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                data-active={isActive(l.href)}
                className={`nav-link ${isActive(l.href) ? "is-active" : ""}`}
                onMouseEnter={(e) => moveTo(e.currentTarget)}
                onFocus={(e) => moveTo(e.currentTarget)}
              >
                {l.label}
              </Link>
            ))}
          </nav>

          <div className="nav-actions">
            <Link href="/cart" className="nav-icon" aria-label={`Cart${cartCount ? `, ${cartCount} items` : ""}`}>
              <IconBag size={20} />
              {cartCount > 0 && (
                <span key={bump} className="nav-badge">{cartCount > 99 ? "99+" : cartCount}</span>
              )}
            </Link>

            <div className="nav-profile" ref={profileRef}>
              <button
                type="button"
                className={`nav-icon ${menuOpen ? "is-on" : ""}`}
                aria-label="Account menu"
                aria-haspopup="menu"
                aria-expanded={menuOpen}
                onClick={() => setMenuOpen((v) => !v)}
              >
                <IconUser size={20} />
              </button>
              <div className={`menu ${menuOpen ? "is-open" : ""}`} role="menu">
                {!authReady ? (
                  <div className="menu-skel"><span className="skeleton" /><span className="skeleton" /><span className="skeleton" /></div>
                ) : isLoggedIn ? (
                  <>
                    {isAdmin && (
                      <Link href="/admin" role="menuitem" className="menu-item" onClick={() => setMenuOpen(false)}>
                        <IconGrid size={18} /> Admin
                      </Link>
                    )}
                    <Link href="/profile" role="menuitem" className="menu-item" onClick={() => setMenuOpen(false)}>
                      <IconUser size={18} /> Profile
                    </Link>
                    <Link href="/transactions" role="menuitem" className="menu-item" onClick={() => setMenuOpen(false)}>
                      <IconReceipt size={18} /> Transactions
                    </Link>
                    <div className="menu-sep" aria-hidden />
                    <button type="button" role="menuitem" className="menu-item is-danger" onClick={signOut}>
                      <IconLogout size={18} /> Sign out
                    </button>
                  </>
                ) : (
                  <>
                    <Link href="/login" role="menuitem" className="menu-item" onClick={() => setMenuOpen(false)}>
                      <IconUser size={18} /> Sign in
                    </Link>
                    <Link href="/login?mode=signup" role="menuitem" className="menu-item" onClick={() => setMenuOpen(false)}>
                      <IconArrowUpRight size={18} /> Create account
                    </Link>
                  </>
                )}
              </div>
            </div>

            <button
              type="button"
              className={`nav-burger ${mobileOpen ? "is-open" : ""}`}
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
              aria-controls="mobile-sheet"
              aria-expanded={mobileOpen}
              onClick={() => setMobileOpen((o) => !o)}
            >
              <span /><span />
            </button>
          </div>
        </div>
      </header>

      <div className={`sheet-scrim ${mobileOpen ? "is-open" : ""}`} onClick={() => setMobileOpen(false)} aria-hidden />
      <nav id="mobile-sheet" className={`sheet ${mobileOpen ? "is-open" : ""}`} aria-hidden={!mobileOpen} aria-label="Mobile navigation">
        <div className="sheet-links">
          {links.map((l, i) => (
            <Link
              key={l.href}
              href={l.href}
              className={`sheet-link ${isActive(l.href) ? "is-active" : ""}`}
              style={{ "--i": i }}
              tabIndex={mobileOpen ? 0 : -1}
              onClick={() => setMobileOpen(false)}
            >
              <span>{l.label}</span>
              <IconArrowUpRight size={20} />
            </Link>
          ))}
        </div>
        <div className="sheet-foot" style={{ "--i": links.length }}>
          <Link href="/custom-order" className="btn btn-gold btn-block" tabIndex={mobileOpen ? 0 : -1} onClick={() => setMobileOpen(false)}>
            Design your cake
          </Link>
        </div>
      </nav>
    </>
  );
}
