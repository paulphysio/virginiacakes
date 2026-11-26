import { Fraunces, Figtree } from "next/font/google";
import "./globals.css";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import Effects from "../components/Effects";
import Toaster from "../components/Toaster";

const display = Fraunces({
  variable: "--font-display",
  subsets: ["latin"],
  style: ["normal", "italic"],
  axes: ["SOFT", "WONK", "opsz"],
  display: "swap",
});

const sans = Figtree({
  variable: "--font-sans",
  subsets: ["latin"],
  display: "swap",
});

export const metadata = {
  title: "Virginia's Cakes & Confectionery — Irresistibly the best",
  description:
    "Virginia's Cakes & Confectionery: luxury cakes, cupcakes, banana bread, small chops, waffles, food trays and more — handcrafted with elegance and delivered fresh.",
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#FBF4EE",
};

// Soap bubbles drifting up behind the page: [left, size, delay, duration]
const BUBBLES = [
  ["6%", 46, 0, 26], ["18%", 22, 7, 21], ["33%", 64, 3, 34], ["52%", 28, 12, 24],
  ["67%", 52, 5, 30], ["81%", 20, 15, 22], ["92%", 38, 9, 28],
];

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* Flag JS before first paint so reveal animations never flash */}
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('fx')" }} />
      </head>
      <body className={`${display.variable} ${sans.variable}`}>
        <div className="ambient" aria-hidden>
          <span className="blob blob-rose" />
          <span className="blob blob-butter" />
          <span className="blob blob-lilac" />
          <span className="blob blob-mint" />
          {BUBBLES.map(([x, s, d, t], i) => (
            <span key={i} className="bubble" style={{ "--x": x, "--s": `${s}px`, "--d": `${d}s`, "--t": `${t}s` }} />
          ))}
        </div>
        <Navbar />
        <main className="site-main">{children}</main>
        <Footer />
        <Toaster />
        <Effects />
      </body>
    </html>
  );
}
