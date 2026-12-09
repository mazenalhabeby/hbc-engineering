import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { AT_ENTITY, EMAIL, EMAIL_HREF, PHONE, PHONE_HREF, US_ENTITY } from "@/lib/company";
import "./legal.css";

/** Shared frame of /privacy and /terms (header with logo + back link, footer). */
export default function LegalPage({ title, updated, children }: { title: string; updated: string; children: ReactNode }) {
  return (
    <div className="hbc-legal">
      <header style={{ borderBottom: "1px solid #E4DED3" }}>
        <div className="bar">
          <Link href="/">
            <Image
              src="/assets/img/hbc-logo-row-light.svg"
              alt="HBC Engineering"
              width={1372}
              height={399}
              unoptimized
              priority
              style={{ height: 60, width: "auto", maxWidth: "60vw", display: "block" }}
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
        <strong>{US_ENTITY.name}</strong>
        <br />
        {US_ENTITY.lines[0]}
        <br />
        {US_ENTITY.lines[1]}
        <br />
        Phone: <a href={PHONE_HREF}>{PHONE}</a>
        <br />
        Email: <a href={EMAIL_HREF}>{EMAIL}</a>
      </p>
      <p>
        <strong>{AT_ENTITY.name}</strong>
        <br />
        {AT_ENTITY.lines[0]}
        <br />
        {AT_ENTITY.lines[1]}
      </p>
    </>
  );
}
