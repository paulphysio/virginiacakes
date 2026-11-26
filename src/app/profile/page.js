"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { supabase } from "../../lib/supabaseClient";
import { Loader } from "../../components/ProductCard";
import { IconReceipt, IconBag, IconSparkle, IconCake } from "../../components/Icons";

export default function ProfilePage() {
  const router = useRouter();
  const [user, setUser] = useState(null);

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (!user) return router.replace("/login?next=/profile");
      setUser(user);
    });
  }, [router]);

  if (!user) return <Loader />;

  const name = user.user_metadata?.full_name || "";
  const initial = (name || user.email || "?").trim().charAt(0).toUpperCase();
  const phone = user.user_metadata?.phone;

  return (
    <div className="container-narrow" style={{ paddingBottom: 40 }}>
      <header className="page-head">
        <span className="eyebrow">Your account</span>
        <h1>Hello{name ? <>, <span className="ital">{name.split(" ")[0]}</span></> : ""}</h1>
      </header>

      <div className="profile-card glass rim reveal">
        <div className="avatar" aria-hidden>{initial}</div>
        <div>
          <h2>{name || "Sweet tooth"}</h2>
          <p>{user.email}</p>
          {phone && <p>{phone}</p>}
        </div>
      </div>

      <div className="tiles">
        <Tile i={0} href="/transactions" icon={<IconReceipt size={20} />} c1="#FFF1C9" c2="#F9DE98" title="Transactions" text="Payments & order status" />
        <Tile i={1} href="/cart" icon={<IconBag size={20} />} c1="#FCE1EA" c2="#F6B9CB" title="Cart" text="Pick up where you left off" />
        <Tile i={2} href="/custom-order" icon={<IconSparkle size={20} />} c1="#E9E0FA" c2="#D3C1F3" title="Custom order" text="Design something new" />
        <Tile i={3} href="/cakes" icon={<IconCake size={20} />} c1="#E4F5EC" c2="#BDE6D6" title="Browse cakes" text="Fresh from the oven" />
      </div>
    </div>
  );
}

function Tile({ href, icon, title, text, c1, c2, i }) {
  return (
    <Link href={href} className="tile glass reveal" style={{ "--i": i }}>
      <span className="jelly-icon" style={{ "--c1": c1, "--c2": c2 }}>{icon}</span>
      <span><strong>{title}</strong><small>{text}</small></span>
    </Link>
  );
}
