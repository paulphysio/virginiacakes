import Link from "next/link";
import { IconAward, IconLeaf, IconPencilRuler, IconArrowRight } from "../../components/Icons";

export const metadata = {
  title: "About — Virginia's Cakes & Confectionery",
};

export default function AboutPage() {
  return (
    <div className="container" style={{ paddingBottom: 40 }}>
      <header className="page-head">
        <span className="eyebrow">Our story</span>
        <h1>Every cake is a <span className="ital">work of art</span></h1>
        <p>Meticulously crafted with premium ingredients and refined techniques.</p>
      </header>

      <section className="story section-tight">
        <div className="story-media reveal slide-left">
          <img src="/custom_cake.jpg" alt="A handcrafted celebration cake by Virginia's" />
        </div>
        <div className="story-copy reveal slide-right">
          <h2>Irresistibly <span className="ital">the best</span>, on purpose.</h2>
          <p>
            At Virginia&rsquo;s Cakes and Confectionery, every cake is a work of art, meticulously crafted
            with premium ingredients and refined techniques. From foil cakes and bento boxes to banana bread,
            small chops, waffles and food trays, everything leaves our kitchen baked fresh for your moment.
          </p>
          <p>
            Our craft has been recognised at the Bakers&rsquo; Choice Easter Bake&#8209;Off Challenge, and we
            bring that same standard to every birthday, wedding and quiet Tuesday treat.
          </p>
          <Link href="/custom-order" className="btn btn-primary btn-lg" style={{ marginTop: 10 }}>
            Design with us <IconArrowRight size={18} />
          </Link>
        </div>
      </section>

      <section className="section-tight">
        <div className="features-grid" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))" }}>
          <div className="feature glass rim reveal" style={{ "--i": 0 }}>
            <span className="jelly-icon"><IconAward size={26} /></span>
            <h3>Award-winning</h3>
            <p>Winner of the Bakers&rsquo; Choice Easter Bake&#8209;Off Challenge.</p>
          </div>
          <div className="feature glass rim reveal" style={{ "--i": 1 }}>
            <span className="jelly-icon" style={{ "--c1": "#E4F5EC", "--c2": "#BDE6D6" }}><IconLeaf size={26} /></span>
            <h3>Premium ingredients</h3>
            <p>Only fresh, premium ingredients make it into our mixing bowls.</p>
          </div>
          <div className="feature glass rim reveal" style={{ "--i": 2 }}>
            <span className="jelly-icon" style={{ "--c1": "#E9E0FA", "--c2": "#D3C1F3" }}><IconPencilRuler size={26} /></span>
            <h3>Designed with you</h3>
            <p>Consultation, concept and creation, shaped around your vision.</p>
          </div>
        </div>
      </section>

      <section className="section-tight">
        <div className="cta-band reveal zoom">
          <div>
            <h2>Have a celebration coming up?</h2>
            <p>Tell us about it. We&rsquo;ll bring the cake.</p>
          </div>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <Link href="/cakes" className="btn btn-outline" style={{ color: "#FFF4DE", background: "rgba(255,255,255,0.08)", borderColor: "rgba(255,255,255,0.2)" }}>Browse cakes</Link>
            <Link href="/contact" className="btn btn-gold">Get in touch</Link>
          </div>
        </div>
      </section>
    </div>
  );
}
