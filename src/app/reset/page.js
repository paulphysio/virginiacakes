"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import { supabase } from "../../lib/supabaseClient";
import { Loader } from "../../components/ProductCard";
import { IconShield, IconArrowLeft, IconClose, IconCheck } from "../../components/Icons";

function ResetContent() {
  const search = useSearchParams();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [mode, setMode] = useState("request"); // "request" or "update"
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Supabase redirects here with a recovery token: switch to update mode
    if (search.get("type") === "recovery") setMode("update");
  }, [search]);

  async function requestReset(e) {
    e.preventDefault();
    setLoading(true);
    setError("");
    setMessage("");
    try {
      const redirectTo = window.location.origin + "/reset"; // comes back with type=recovery
      const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo });
      if (error) throw error;
      setMessage("If an account exists for that email, a reset link has been sent.");
    } catch (err) {
      setError(err?.message || "Unable to send reset email");
    } finally {
      setLoading(false);
    }
  }

  async function updatePassword(e) {
    e.preventDefault();
    setLoading(true);
    setError("");
    setMessage("");
    try {
      if (password !== confirm) throw new Error("Passwords do not match");
      const { error } = await supabase.auth.updateUser({ password });
      if (error) throw error;
      setMessage("Password updated. Redirecting to sign in…");
      setTimeout(() => router.replace("/login"), 1400);
    } catch (err) {
      setError(err?.message || "Unable to update password");
    } finally {
      setLoading(false);
    }
  }

  const feedback = (
    <>
      {error && <div className="alert alert-error" role="alert"><IconClose size={16} /> {error}</div>}
      {message && <div className="alert alert-success"><IconCheck size={16} /> {message}</div>}
    </>
  );

  return (
    <div className="container" style={{ maxWidth: 520, paddingBottom: 40 }}>
      <header className="page-head">
        <div className="empty-art" style={{ margin: "0 auto 18px", width: 92, height: 92 }}><IconShield size={36} /></div>
        <h1 style={{ fontSize: "clamp(2rem, 5vw, 2.8rem)" }}>{mode === "request" ? "Reset password" : "Set a new password"}</h1>
        <p>{mode === "request" ? "We'll email you a secure link." : "Choose something memorable (but not 'cake')."}</p>
      </header>
      <div className="card card-pad rim">
        {mode === "request" ? (
          <form onSubmit={requestReset} style={{ display: "grid", gap: 14 }}>
            <label className="field">
              <span>Email</span>
              <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" autoComplete="email" />
            </label>
            {feedback}
            <button className="btn btn-gold btn-lg btn-block" type="submit" disabled={loading}>{loading ? "Please wait…" : "Send reset link"}</button>
          </form>
        ) : (
          <form onSubmit={updatePassword} style={{ display: "grid", gap: 14 }}>
            <label className="field">
              <span>New password</span>
              <input type="password" minLength={6} required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Enter new password" autoComplete="new-password" />
            </label>
            <label className="field">
              <span>Confirm password</span>
              <input type="password" minLength={6} required value={confirm} onChange={(e) => setConfirm(e.target.value)} placeholder="Re-enter new password" autoComplete="new-password" />
            </label>
            {feedback}
            <button className="btn btn-gold btn-lg btn-block" type="submit" disabled={loading}>{loading ? "Please wait…" : "Update password"}</button>
          </form>
        )}
      </div>
      <p style={{ textAlign: "center", marginTop: 18 }}>
        <Link href="/login" className="link" style={{ display: "inline-flex", alignItems: "center", gap: 6 }}><IconArrowLeft size={15} /> Back to sign in</Link>
      </p>
    </div>
  );
}

export default function ResetPage() {
  return (
    <Suspense fallback={<Loader />}>
      <ResetContent />
    </Suspense>
  );
}
