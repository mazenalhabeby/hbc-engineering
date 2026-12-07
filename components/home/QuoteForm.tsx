"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { C, EMAIL } from "./tokens";

const label = { display: "flex", flexDirection: "column", gap: 6, fontSize: 14, fontWeight: 600 } as const;
const fullRow = { ...label, gridColumn: "1 / -1" } as const;
const control = {
  height: 48,
  border: `1px solid ${C.mist}`,
  borderRadius: 4,
  padding: "0 14px",
  background: C.white,
} as const;

const REQUEST_TYPES = ["Proposal / RFQ", "Executive briefing (30 min)", "Master service agreement", "Emergency service"];
const SITES = ["1", "2–5", "6–20", "20+"];
const SERVICES = [
  "Engineering & New Build",
  "Industrial Maintenance",
  "Plant Relocation",
  "Fire Protection",
  "Smart Buildings & Energy",
  "IT & Automation",
  "Emergency Service",
];

type Status = "idle" | "sending" | "success" | "error";

/** Opens the visitor's email app with the request – used when /api/contact is unreachable or fails. */
function openMailFallback(d: Record<string, string>) {
  const body =
    `Name: ${d.name}\nCompany: ${d.company}\nEmail: ${d.email}\nPhone: ${d.phone}\nRequest type: ${d.requestType}` +
    `\nNumber of sites: ${d.sites}\nService: ${d.service}\n\n${d.message}`;
  window.location.href =
    `mailto:${EMAIL}?subject=` +
    encodeURIComponent(`Website request: ${d.requestType} – ${d.company}`) +
    "&body=" +
    encodeURIComponent(body);
}

export default function QuoteForm() {
  const [status, setStatus] = useState<Status>("idle");

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }
    const data: Record<string, string> = {};
    new FormData(form).forEach((v, k) => {
      data[k] = String(v).trim();
    });
    if (data.website) return; // honeypot: bots fill this, humans never see it

    setStatus("sending");
    try {
      const res = await fetch(form.getAttribute("action") || "/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      form.reset();
      setStatus("success");
    } catch {
      openMailFallback(data);
      setStatus("error");
    }
  }

  const sending = status === "sending";

  return (
    <form
      id="quote-form"
      className="qform"
      action="/api/contact"
      method="post"
      onSubmit={onSubmit}
      style={{
        flex: "1 1 560px",
        minWidth: 0,
        background: C.sand,
        borderRadius: 6,
        padding: 40,
        display: "grid",
        gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
        gap: 20,
        position: "relative",
      }}
    >
      <label style={label}>
        Full name
        <input type="text" name="name" required autoComplete="name" style={control} />
      </label>
      <label style={label}>
        Company
        <input type="text" name="company" required autoComplete="organization" style={control} />
      </label>
      <label style={label}>
        Work email
        <input type="email" name="email" required autoComplete="email" style={control} />
      </label>
      <label style={label}>
        Phone
        <input type="tel" name="phone" required autoComplete="tel" style={control} />
      </label>
      <label style={label}>
        Request type
        <select name="requestType" style={control}>
          {REQUEST_TYPES.map((o) => (
            <option key={o}>{o}</option>
          ))}
        </select>
      </label>
      <label style={label}>
        Number of sites
        <select name="sites" style={control}>
          {SITES.map((o) => (
            <option key={o}>{o}</option>
          ))}
        </select>
      </label>
      <label style={fullRow}>
        Service needed
        <select name="service" style={control}>
          {SERVICES.map((o) => (
            <option key={o}>{o}</option>
          ))}
        </select>
      </label>
      <label style={fullRow}>
        Project details
        <textarea
          name="message"
          rows={4}
          style={{ border: `1px solid ${C.mist}`, borderRadius: 4, padding: "12px 14px", background: C.white }}
        />
      </label>
      {/* Honeypot – invisible for people, filled in by bots */}
      <input
        type="text"
        name="website"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        style={{ position: "absolute", left: -9999, width: 1, height: 1, opacity: 0 }}
      />
      <button
        type="submit"
        disabled={sending}
        style={{
          gridColumn: "1 / -1",
          height: 56,
          border: 0,
          borderRadius: 4,
          background: C.red,
          color: C.white,
          fontWeight: 700,
          fontSize: 16,
          cursor: "pointer",
        }}
      >
        {sending ? "Sending…" : "Submit Request"}
      </button>
      <div id="form-success" hidden={status !== "success"} style={{ gridColumn: "1 / -1" }}>
        <div
          role="status"
          style={{
            gridColumn: "1 / -1",
            background: "#E7F5EC",
            color: "#0F5132",
            borderRadius: 4,
            padding: 16,
            fontSize: 15,
            fontWeight: 600,
          }}
        >
          Thank you — your request has been sent. A senior project lead will contact you within one business day.
        </div>
      </div>
      <div id="form-error" hidden={status !== "error"} style={{ gridColumn: "1 / -1" }}>
        <div
          role="alert"
          style={{ background: "#FDECEA", color: "#8C1D17", borderRadius: 4, padding: 16, fontSize: 15, fontWeight: 600 }}
        >
          Your email app was opened with your request so you can send it directly. You can also call us at +1 (469)
          475-4604.
        </div>
      </div>
      <div style={{ gridColumn: "1 / -1", fontSize: 12, lineHeight: 1.5, color: C.muted }}>
        By submitting, you agree to our <Link href="/privacy">Privacy Policy</Link>.
      </div>
    </form>
  );
}
