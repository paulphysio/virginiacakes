"use client";

import { Suspense, useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { supabase } from "../../lib/supabaseClient";
import { getCartWithItems } from "../../lib/cart";
import { formatNaira } from "../../lib/format";
import { Loader } from "../../components/ProductCard";
import { IconCopy, IconCheck, IconUpload, IconWhatsApp, IconBag, IconArrowRight, IconCheckCircle, IconClose } from "../../components/Icons";

// ====== Bank Account Details (Static) ======
const ACCOUNT_NUMBER = "1001622115";
const BANK_NAME = "VFD Microfinance Bank";
const ACCOUNT_NAME = "Athanesius Virginia Ezindu";
// Full international format without '+', e.g. 2348012345678
const WHATSAPP_NUMBER = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "";

// Race a promise with a timeout to avoid indefinite hanging
function raceWithTimeout(promise, ms, label = "operation") {
  return Promise.race([
    promise,
    new Promise((_, reject) => setTimeout(() => reject(new Error(`${label} timed out after ${ms}ms`)), ms)),
  ]);
}

// Compress an image strongly using canvas
function compressImage(file, maxW = 1024, maxH = 1024, quality = 0.3) {
  return new Promise((resolve, reject) => {
    try {
      const img = new Image();
      const objectUrl = URL.createObjectURL(file);
      img.onload = () => {
        try {
          let { width, height } = img;
          const ratio = Math.min(maxW / width, maxH / height, 1);
          width = Math.floor(width * ratio);
          height = Math.floor(height * ratio);
          const canvas = document.createElement("canvas");
          canvas.width = width;
          canvas.height = height;
          canvas.getContext("2d").drawImage(img, 0, 0, width, height);
          canvas.toBlob(
            (blob) => {
              try { URL.revokeObjectURL(objectUrl); } catch {}
              if (!blob) return reject(new Error("Compression failed"));
              resolve(blob);
            },
            "image/jpeg",
            quality
          );
        } catch (err) {
          try { URL.revokeObjectURL(objectUrl); } catch {}
          reject(err);
        }
      };
      img.onerror = () => { try { URL.revokeObjectURL(objectUrl); } catch {} reject(new Error("Invalid image")); };
      img.src = objectUrl;
    } catch (err) {
      reject(err);
    }
  });
}

function fileToBase64(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result.split(",")[1]);
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

function CopyRow({ label, value, mono }) {
  const [copied, setCopied] = useState(false);
  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {}
  }
  return (
    <div className="copy-row">
      <div>
        <span className="bank-label">{label}</span>
        <strong className={mono ? "bank-number" : undefined}>{value}</strong>
      </div>
      <button type="button" className={`copy-btn ${copied ? "is-copied" : ""}`} onClick={copy} aria-label={`Copy ${label}`}>
        {copied ? <><IconCheck size={14} /> Copied</> : <><IconCopy size={14} /> Copy</>}
      </button>
    </div>
  );
}

function CheckoutContent() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0);
  const [cartId, setCartId] = useState(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  // Form state for bank transfer submission
  const [payerName, setPayerName] = useState("");
  const [phone, setPhone] = useState("");
  const [transferRef, setTransferRef] = useState("");
  const [paidAt, setPaidAt] = useState("");
  const [proofFile, setProofFile] = useState(null);
  const [proofPreview, setProofPreview] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [showWhatsAppPrompt, setShowWhatsAppPrompt] = useState(false);
  const [whatsAppUrl, setWhatsAppUrl] = useState("");

  const load = useCallback(async (uid) => {
    setLoading(true);
    setError("");
    try {
      const { cartId, items, total_naira } = await getCartWithItems(uid);
      setCartId(cartId);
      setItems(items || []);
      setTotal(total_naira || 0);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (!user) return router.replace("/login?next=/checkout");
      setUser(user);
      load(user.id);
    });
  }, [router, load]);

  useEffect(() => {
    if (!proofFile) { setProofPreview(""); return; }
    const url = URL.createObjectURL(proofFile);
    setProofPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [proofFile]);

  const formattedTotal = useMemo(() => formatNaira(total), [total]);

  async function submitBankTransfer(e) {
    e?.preventDefault?.();
    try {
      setError("");
      setMessage("");
      if (!user) return router.push("/login?next=/checkout");
      if (!cartId || items.length === 0 || total <= 0) throw new Error("Your cart is empty");
      if (!payerName.trim()) throw new Error("Please enter the payer's full name");
      if (!phone.trim()) throw new Error("Please enter your phone number");
      if (!proofFile) throw new Error("Please upload a clear screenshot or photo of the transfer receipt");

      setSubmitting(true);

      // Strong compression with timeout safety; ensure max ~500KB
      const compressed = await raceWithTimeout(compressImage(proofFile, 1024, 1024, 0.28), 20000, "Image compression");
      let finalBlob = compressed;
      if (compressed.size > 500 * 1024) {
        finalBlob = await raceWithTimeout(compressImage(proofFile, 900, 900, 0.22), 15000, "Secondary compression");
      }
      const proof_base64 = await fileToBase64(finalBlob);

      const payload = {
        user_id: user.id,
        payer_name: payerName.trim(),
        phone: phone.trim(),
        transfer_reference: transferRef.trim() || null,
        paid_at: paidAt || null,
        proof_base64,
        proof_mime: "image/jpeg",
        proof_size: finalBlob.size,
      };

      const { data: sessionData } = await supabase.auth.getSession();
      const accessToken = sessionData?.session?.access_token;

      const resp = await raceWithTimeout(
        fetch("/api/checkout/submit-proof", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
          },
          body: JSON.stringify(payload),
        }),
        20000,
        "Payment submission"
      );
      if (!resp.ok) {
        const errJson = await resp.json().catch(() => ({}));
        throw new Error(errJson?.error || `Submission failed (${resp.status})`);
      }
      await resp.json();

      setMessage("Thank you! Your payment proof has been submitted for review. We'll verify and update your order shortly.");
      try { window.dispatchEvent(new CustomEvent("cart:updated")); } catch {}

      // Auto-open WhatsApp chat if configured (uses values before the form resets)
      if (WHATSAPP_NUMBER) {
        const text = `Hello Virginia Cakes, I just submitted proof of payment for ${formattedTotal}. Name: ${payerName}. Ref: ${transferRef || "N/A"}.`;
        const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
        setWhatsAppUrl(url);
        try {
          const win = window.open(url, "_blank", "noopener,noreferrer");
          if (!win) setShowWhatsAppPrompt(true);
        } catch {
          setShowWhatsAppPrompt(true);
        }
      }

      await load(user.id);
      setPayerName("");
      setPhone("");
      setTransferRef("");
      setPaidAt("");
      setProofFile(null);
    } catch (e) {
      setError(e?.message || "Unable to submit your payment proof. Please check your internet connection and try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) return <Loader label="Preparing checkout…" />;

  // Success (cart cleared after submitting) or genuinely empty cart
  if (items.length === 0) {
    return (
      <div className="container-narrow" style={{ paddingBottom: 40 }}>
        <div className="card empty" style={{ marginTop: 30 }}>
          <div className="empty-art">{message ? <IconCheckCircle size={44} /> : <IconBag size={40} />}</div>
          <h3>{message ? "Order received!" : "Your cart is empty"}</h3>
          <p>{message || "Add something sweet before checking out."}</p>
          {showWhatsAppPrompt && whatsAppUrl && (
            <a href={whatsAppUrl} target="_blank" rel="noopener noreferrer" className="btn btn-outline">
              <IconWhatsApp size={18} /> Your browser blocked WhatsApp. Open it here
            </a>
          )}
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap", justifyContent: "center" }}>
            {message && <Link href="/transactions" className="btn btn-outline">View transactions</Link>}
            <Link href="/cakes" className="btn btn-gold">Keep browsing <IconArrowRight size={16} /></Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container" style={{ paddingBottom: 40 }}>
      <header className="page-head">
        <span className="eyebrow is-gold">Almost yours</span>
        <h1>Checkout</h1>
        <p>Transfer the total, upload your receipt, and we&rsquo;ll get baking.</p>
      </header>

      <div className="split">
        <form onSubmit={submitBankTransfer} style={{ display: "grid", gap: 18 }}>
          <section className="step-card glass rim">
            <div className="step-head">
              <span className="step-num">1</span>
              <div><h3>Transfer {formattedTotal}</h3><p>Send the exact total to this account.</p></div>
            </div>
            <div className="bank-card">
              <div className="bank-card-top">
                <span className="bank-chip" aria-hidden />
                <span className="bank-label">{BANK_NAME}</span>
              </div>
              <CopyRow label="Account number" value={ACCOUNT_NUMBER} mono />
              <div className="bank-rows">
                <CopyRow label="Account name" value={ACCOUNT_NAME} />
                <CopyRow label="Bank" value={BANK_NAME} />
              </div>
            </div>
            {WHATSAPP_NUMBER && (
              <a
                className="wa-link"
                href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(`Hello Virginia Cakes, I just paid ${formattedTotal}. Name: ${payerName || ""}. Ref: ${transferRef || ""}.`)}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                <IconWhatsApp size={18} /> Questions? Message us on WhatsApp
              </a>
            )}
          </section>

          <section className="step-card glass rim">
            <div className="step-head">
              <span className="step-num">2</span>
              <div><h3>Upload proof</h3><p>So we can match your transfer to your order.</p></div>
            </div>
            <div className="form-grid">
              <label className="field">
                <span>Full name on the transfer</span>
                <input type="text" value={payerName} onChange={(e) => setPayerName(e.target.value)} placeholder="e.g., John Doe" autoComplete="name" required />
              </label>
              <label className="field">
                <span>Phone number</span>
                <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="e.g., 0803 123 4567" autoComplete="tel" required />
              </label>
              <label className="field">
                <span>Transfer reference (optional)</span>
                <input type="text" value={transferRef} onChange={(e) => setTransferRef(e.target.value)} placeholder="e.g., Order 1234" />
              </label>
              <label className="field">
                <span>Payment date (optional)</span>
                <input type="datetime-local" value={paidAt} onChange={(e) => setPaidAt(e.target.value)} />
              </label>
              <label className={`dropzone span-2 ${proofFile ? "is-filled" : ""}`}>
                <input type="file" accept="image/*" onChange={(e) => setProofFile(e.target.files?.[0] || null)} required={!proofFile} />
                <span className="dropzone-thumb">
                  {proofPreview ? <img src={proofPreview} alt="Receipt preview" /> : <IconUpload size={24} />}
                </span>
                <span>
                  <strong>{proofFile ? proofFile.name : "Tap to upload your receipt"}</strong>
                  <small>{proofFile ? "Looks good. Tap to change." : "JPG or PNG screenshot. We compress it to save your data."}</small>
                </span>
              </label>
            </div>

            {error && <div className="alert alert-error" role="alert"><IconClose size={16} /> {error}</div>}
            {message && <div className="alert alert-success"><IconCheck size={16} /> {message}</div>}

            <button className="btn btn-gold btn-lg btn-block" type="submit" disabled={submitting}>
              {submitting ? "Submitting…" : <>Submit proof &amp; place order <IconArrowRight size={18} /></>}
            </button>
          </section>
        </form>

        <aside className="sticky-col">
          <div className="summary glass rim">
            <h3>Your order</h3>
            {items.map((it) => (
              <div key={it.id} className="summary-row">
                <span>{it.product?.name} × {it.quantity}</span>
                <span>{formatNaira((it.product?.price_naira || 0) * it.quantity)}</span>
              </div>
            ))}
            <div className="summary-total" style={{ marginBottom: 0 }}><span>Total</span><span>{formattedTotal}</span></div>
          </div>
        </aside>
      </div>
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense fallback={<Loader label="Preparing checkout…" />}>
      <CheckoutContent />
    </Suspense>
  );
}
