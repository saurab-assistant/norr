"use client";
import { useState } from "react";
import type { Store } from "../lib/types";

const emailOk = (e: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);

export function Newsletter({ store }: { store: Store }) {
  const [email, setEmail] = useState(""); const [msg, setMsg] = useState(""); const [err, setErr] = useState(false);
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailOk(email)) { setErr(true); setMsg("Please enter a valid email address."); return; }
    setErr(false); setMsg(`Welcome to ${store.brand} — use code ${store.promoCode} for ${store.promoPct}% off. (Demo store: no email was sent.)`); setEmail("");
  };
  return (
    <section className="newsletter"><div className="wrap">
      <p className="eyebrow">The inner circle</p>
      <h2 className="display">{store.newsletter.title}</h2>
      <p>{store.newsletter.sub}</p>
      <form className="news-form" onSubmit={submit} noValidate>
        <label className="sr-only" htmlFor={`nl-${store.slug}`} style={{ position: "absolute", left: "-9999px" }}>Email address</label>
        <input id={`nl-${store.slug}`} className="input" type="email" required aria-required="true" aria-invalid={err} aria-describedby={msg ? `nl-${store.slug}-msg` : undefined} placeholder="your@email.com" value={email} onChange={e => { setEmail(e.target.value); if (err) { setErr(false); setMsg(""); } }} autoComplete="email" />
        <button className="btn accent" type="submit">Join &amp; save {store.promoPct}%</button>
      </form>
      {msg && <p id={`nl-${store.slug}-msg`} className={`form-msg ${err ? "err" : "ok"}`} role={err ? "alert" : "status"}>{msg}</p>}
    </div></section>
  );
}

export function ContactForm({ store }: { store: Store }) {
  const [f, setF] = useState({ name: "", email: "", topic: "Order help", message: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [sent, setSent] = useState(false);
  const submit = (e: React.FormEvent) => {
    e.preventDefault(); const er: Record<string, string> = {};
    if (f.name.trim().length < 2) er.name = "Please tell us your name.";
    if (!emailOk(f.email)) er.email = "Please enter a valid email address.";
    if (f.message.trim().length < 10) er.message = "Please write a little more (10+ characters).";
    setErrors(er);
    const firstBad = Object.keys(er)[0];
    if (firstBad) { document.getElementById(firstBad === "message" ? "c-msg" : `c-${firstBad}`)?.focus(); return; }
    setSent(true);
  };
  if (sent) return (
    <div className="confirm" style={{ padding: "3rem 1rem" }}>
      <div className="tick">✓</div><h1 className="display" style={{ fontSize: "2.4rem" }}>Message sent</h1>
      <p>Thanks, {f.name.split(" ")[0]} — in the live store the {store.brand} team would reply to {f.email} within one business day. (Demo: nothing was sent.)</p>
      <button className="btn ghost" onClick={() => { setSent(false); setF({ name: "", email: "", topic: "Order help", message: "" }); }}>Send another message</button>
    </div>
  );
  const set = (k: string, v: string) => { setF({ ...f, [k]: v }); if (errors[k]) setErrors({ ...errors, [k]: "" }); };
  return (
    <form className="form-grid" onSubmit={submit} noValidate>
      <div className="field"><label htmlFor="c-name">Your name *</label>
        <input id="c-name" className="input" required aria-required="true" aria-invalid={!!errors.name} aria-describedby={errors.name ? "c-name-err" : undefined} value={f.name} onChange={e => set("name", e.target.value)} autoComplete="name" placeholder="Alex Morgan" />
        {errors.name && <span className="err" id="c-name-err" role="alert">{errors.name}</span>}</div>
      <div className="field"><label htmlFor="c-email">Email *</label>
        <input id="c-email" className="input" type="email" required aria-required="true" aria-invalid={!!errors.email} aria-describedby={errors.email ? "c-email-err" : undefined} value={f.email} onChange={e => set("email", e.target.value)} autoComplete="email" placeholder="you@email.com" />
        {errors.email && <span className="err" id="c-email-err" role="alert">{errors.email}</span>}</div>
      <div className="field full"><label htmlFor="c-topic">Topic</label>
        <select id="c-topic" className="input" value={f.topic} onChange={e => set("topic", e.target.value)}>
          {["Order help", "Product question", "Returns & exchanges", "Wholesale", "Press", "Something else"].map(t => <option key={t}>{t}</option>)}
        </select></div>
      <div className="field full"><label htmlFor="c-msg">Message *</label>
        <textarea id="c-msg" className="input" rows={6} required aria-required="true" aria-invalid={!!errors.message} aria-describedby={errors.message ? "c-msg-err" : undefined} value={f.message} onChange={e => set("message", e.target.value)} placeholder="How can we help?" />
        {errors.message && <span className="err" id="c-msg-err" role="alert">{errors.message}</span>}</div>
      <div className="field full"><button className="btn accent" type="submit" style={{ justifyContent: "center" }}>Send message</button></div>
    </form>
  );
}

export function FaqList({ store }: { store: Store }) {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <div style={{ maxWidth: "56rem" }}>
      {store.faqs.map((f, i) => (
        <div className="faq-item" key={i}>
          <button className="faq-q" aria-expanded={open === i} aria-controls={`faq-a-${i}`} onClick={() => setOpen(open === i ? null : i)}>
            <span>{f.q}</span><span className={`faq-icon ${open === i ? "open" : ""}`} aria-hidden="true">+</span>
          </button>
          <div id={`faq-a-${i}`} className={`faq-wrap ${open === i ? "open" : ""}`} aria-hidden={open !== i}>
            <div className="faq-inner"><p className="faq-a">{f.a}</p></div>
          </div>
        </div>
      ))}
    </div>
  );
}
