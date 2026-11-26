"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import { supabase } from "../../lib/supabaseClient";
import { Loader } from "../../components/ProductCard";
import { IconCake, IconSparkle, IconTruck, IconArrowRight, IconClose, IconCheck } from "../../components/Icons";

function LoginContent() {
  const search = useSearchParams();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [mode, setMode] = useState(search.get("mode") === "signup" ? "signup" : "signin");

  useEffect(() => {
    const next = search.get("next");
    // If already authenticated, redirect
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (user) router.replace(next || "/");
    });
  }, [router, search]);

  function switchMode(m) {
    setMode(m);
    setError("");
    setSuccess("");
  }

  async function onSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess("");
    try {
      const next = search.get("next");
      if (mode === "signin") {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        setSuccess("Signed in. Taking you back…");
        setTimeout(() => router.replace(next || "/"), 500);
      } else {
        if (password !== confirmPassword) throw new Error("Passwords do not match");
        if (!fullName.trim()) throw new Error("Please enter your full name");
        if (password.length < 6) throw new Error("Password must be at least 6 characters");
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: { data: { full_name: fullName, phone } },
        });
        if (error) throw error;
        // Email confirmation required
        if (data?.user && !data.session) {
          setSuccess("Account created! Please check your email to verify your account.");
          setLoading(false);
          return;
        }
        setSuccess("Account created. Taking you in…");
        setTimeout(() => router.replace(next || "/"), 500);
      }
    } catch (err) {
      setError(err?.message || "Authentication failed");
      setLoading(false);
    }
  }

  const signup = mode === "signup";

  return (
    <div className="auth">
      <div className="container">
        <div className="auth-card glass rim">
          <aside className="auth-brand">
            <span className="bubble" style={{ "--x": "70%", "--s": "60px", "--d": "0s", "--t": "14s" }} aria-hidden />
            <span className="bubble" style={{ "--x": "20%", "--s": "34px", "--d": "5s", "--t": "12s" }} aria-hidden />
            <span className="bubble" style={{ "--x": "86%", "--s": "22px", "--d": "8s", "--t": "11s" }} aria-hidden />
            <Link href="/" aria-label="Back to home"><img src="/logo.png" alt="Virginia's Cakes and Confectionery" className="auth-logo" /></Link>
            <div>
              <h2>Every celebration deserves <span className="ital" style={{ color: "var(--butter)" }}>something sweet.</span></h2>
              <p>Sign in to order, track your transfers and design custom cakes.</p>
            </div>
            <ul className="auth-perks">
              <li><span><IconCake size={15} /></span> Award-winning bakes, made to order</li>
              <li><span><IconSparkle size={15} /></span> Custom designs with free consultation</li>
              <li><span><IconTruck size={15} /></span> Delivered fresh, right on time</li>
            </ul>
          </aside>

          <div className="auth-form-wrap">
            <div className="seg" style={{ "--n": 2, "--idx": signup ? 1 : 0 }} role="tablist" aria-label="Account">
              <span className="seg-thumb" aria-hidden />
              <button type="button" role="tab" aria-selected={!signup} className={!signup ? "is-on" : ""} onClick={() => switchMode("signin")}>Sign in</button>
              <button type="button" role="tab" aria-selected={signup} className={signup ? "is-on" : ""} onClick={() => switchMode("signup")}>Create account</button>
            </div>

            <div>
              <h1>{signup ? "Join the table" : "Welcome back"}</h1>
              <p>{signup ? "Create an account to place orders and manage your cart." : "Sign in to continue your order."}</p>
            </div>

            <form onSubmit={onSubmit} className="auth-form" key={mode}>
              {signup && (
                <div className="grid-2">
                  <label className="field">
                    <span>Full name</span>
                    <input type="text" required value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Your full name" autoComplete="name" />
                  </label>
                  <label className="field">
                    <span>Phone (optional)</span>
                    <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="0803 123 4567" autoComplete="tel" />
                  </label>
                </div>
              )}
              <label className="field">
                <span>Email</span>
                <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" autoComplete="email" />
              </label>
              <label className="field">
                <span>Password</span>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 6 characters"
                  autoComplete={signup ? "new-password" : "current-password"}
                />
              </label>
              {signup && (
                <label className="field">
                  <span>Confirm password</span>
                  <input type="password" required minLength={6} value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} placeholder="Re-enter password" autoComplete="new-password" />
                </label>
              )}
              {error && <div className="alert alert-error" role="alert"><IconClose size={16} /> {error}</div>}
              {success && <div className="alert alert-success"><IconCheck size={16} /> {success}</div>}

              <button className="btn btn-gold btn-lg btn-block" type="submit" disabled={loading}>
                {loading ? "Please wait…" : <>{signup ? "Create account" : "Sign in"} <IconArrowRight size={18} /></>}
              </button>
            </form>

            <div className="auth-foot">
              {!signup ? <a className="link" href="/reset">Forgot your password?</a> : <span />}
              <span>
                {signup ? "Already have an account? " : "New here? "}
                <button className="link" type="button" onClick={() => switchMode(signup ? "signin" : "signup")}>
                  {signup ? "Sign in" : "Create an account"}
                </button>
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<Loader />}>
      <LoginContent />
    </Suspense>
  );
}
