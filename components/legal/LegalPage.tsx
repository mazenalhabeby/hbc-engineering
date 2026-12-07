import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import "./legal.css";

/** Shared frame of /privacy and /terms (header with logo + back link, footer). */
export default function LegalPage({ title, updated, children }: { title: string; updated: string; children: ReactNode }) {
  return (
    <div className="hbc-legal">
      <header style={{ borderBottom: "1px solid #E4DED3" }}>
        <div className="bar">
          <Link href="/">
            <Image
              src="/assets/img/hbc-logo.webp"
              alt="HBC Engineering"
              width={900}
              height={140}
              sizes="300px"
              loading="eager"
              style={{ height: 46, width: "auto", display: "block" }}
            />
          </Link>
          <Link href="/" style={{ fontWeight: 700, fontSize: 15, color: "#15223B", textDecoration: "none" }}>
            ← Back to homepage
          </Link>
        </div>
      </header>
      <main>
        <h1>{title}</h1>
        <p className="meta">Last updated: {updated}</p>
        {children}
      </main>
      <footer>
        <div className="bar" style={{ padding: "28px 20px" }}>
          <div>© 2026 HBC USA Inc. All rights reserved.</div>
          <div style={{ display: "flex", gap: 20 }}>
            <Link href="/privacy">Privacy Policy</Link>
            <Link href="/terms">Terms of Use</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

/** Contact block used at the end of both legal pages. */
export function LegalContact() {
  return (
    <>
      <p>
        <strong>HBC USA Inc.</strong>
        <br />
        4245 N Central Expy, Suite 490
        <br />
        Dallas, TX 75205, USA
        <br />
        Phone: <a href="tel:+14694754604">+1 (469) 475-4604</a>
        <br />
        Email: <a href="mailto:office@hbc-engineering.com">office@hbc-engineering.com</a>
      </p>
      <p>
        <strong>HBC GmbH</strong>
        <br />
        Kapellenstraße 30
        <br />
        4664 Laakirchen, Austria
      </p>
    </>
  );
}
