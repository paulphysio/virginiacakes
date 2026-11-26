"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { IconCheck, IconClose, IconSparkle } from "./Icons";

// "Sugar Island": a ganache pill that drops from the top of the screen and
// blooms open to show a message, then folds itself away.
export default function Toaster() {
  const [toast, setToast] = useState(null);
  const [phase, setPhase] = useState("idle");
  const timers = useRef([]);

  useEffect(() => {
    const clear = () => { timers.current.forEach(clearTimeout); timers.current = []; };
    const onToast = (e) => {
      clear();
      const detail = e.detail || {};
      const duration = detail.duration || 3400;
      setToast({ ...detail, id: Date.now() });
      setPhase("in");
      timers.current.push(setTimeout(() => setPhase("out"), duration));
      timers.current.push(setTimeout(() => { setPhase("idle"); setToast(null); }, duration + 520));
    };
    window.addEventListener("app:toast", onToast);
    return () => { clear(); window.removeEventListener("app:toast", onToast); };
  }, []);

  if (!toast) return null;
  const tone = toast.tone || "success";
  const dismiss = () => {
    timers.current.forEach(clearTimeout);
    setPhase("out");
    timers.current = [setTimeout(() => { setPhase("idle"); setToast(null); }, 520)];
  };

  return (
    <div className={`island island-${phase} tone-${tone}`} role="status" aria-live="polite" key={toast.id}>
      <div className="island-lead">
        {toast.image ? (
          <img src={toast.image} alt="" className="island-thumb" />
        ) : (
          <span className="island-glyph">
            {tone === "error" ? <IconClose size={16} /> : tone === "info" ? <IconSparkle size={16} /> : <IconCheck size={16} />}
          </span>
        )}
      </div>
      <div className="island-text">
        <strong>{toast.title}</strong>
        {toast.message && <span>{toast.message}</span>}
      </div>
      {toast.href ? (
        <Link href={toast.href} className="island-action" onClick={dismiss}>{toast.action || "Open"}</Link>
      ) : (
        <button type="button" className="island-x" aria-label="Dismiss" onClick={dismiss}><IconClose size={14} /></button>
      )}
    </div>
  );
}
