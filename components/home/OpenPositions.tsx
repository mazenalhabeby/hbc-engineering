import { C, EMAIL, EMAIL_HREF, btnPrimary, eyebrow, heading } from "./tokens";
import { JOBS, applyHref, type Job } from "./jobs";

const tag = {
  fontSize: 12,
  fontWeight: 700,
  letterSpacing: ".06em",
  textTransform: "uppercase",
  padding: "5px 10px",
  borderRadius: 99,
} as const;

const subHead = { fontWeight: 700, fontSize: 15, margin: "16px 0 6px" } as const;
const list = { margin: 0, paddingLeft: 20, fontSize: 15, lineHeight: 1.7, color: C.slate } as const;

function JobCard({ job }: { job: Job }) {
  return (
    <div
      style={{
        background: C.white,
        border: `1px solid ${C.line}`,
        borderTop: `4px solid ${C.red}`,
        borderRadius: 6,
        padding: 32,
        display: "flex",
        flexDirection: "column",
        gap: 14,
      }}
    >
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
        <span style={{ ...tag, background: C.navy, color: C.white }}>Full-time</span>
        <span style={{ ...tag, background: C.sand, color: C.navy }}>{job.location}</span>
      </div>
      <h3 style={heading(32, { lineHeight: 1.05, margin: 0 })}>{job.title}</h3>
      <p style={{ fontSize: 15, lineHeight: 1.6, color: C.slate, margin: 0 }}>{job.summary}</p>
      <details style={{ borderTop: `1px solid ${C.line}`, paddingTop: 12 }}>
        <summary style={{ cursor: "pointer", fontWeight: 700, fontSize: 15, color: C.red }}>View job details</summary>
        <div style={subHead}>What you&apos;ll do</div>
        <ul style={list}>
          {job.tasks.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
        <div style={subHead}>What you bring</div>
        <ul style={list}>
          {job.requirements.map((r) => (
            <li key={r}>{r}</li>
          ))}
        </ul>
      </details>
      <a href={applyHref(job)} style={{ ...btnPrimary(15, "14px 24px"), alignSelf: "flex-start", marginTop: "auto" }}>
        Apply Now
      </a>
    </div>
  );
}

export default function OpenPositions() {
  return (
    <section id="positions" style={{ background: C.sand, padding: "96px 0" }}>
      <div className="wrap">
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "space-between",
            alignItems: "flex-end",
            gap: 24,
            marginBottom: 40,
          }}
        >
          <div>
            <div style={eyebrow()}>Open positions · Dallas, Texas</div>
            <h2 style={heading(56, { margin: 0 })}>Join the HBC Team</h2>
          </div>
          <p style={{ fontSize: 16, lineHeight: 1.6, color: C.slate, maxWidth: 440, margin: 0 }}>
            Send your resume to <a href={EMAIL_HREF}>{EMAIL}</a> — we reply to every application.
          </p>
        </div>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 440px), 1fr))",
            gap: 24,
            alignItems: "start",
          }}
        >
          {JOBS.map((job) => (
            <JobCard key={job.title} job={job} />
          ))}
        </div>
        <p style={{ fontSize: 13, lineHeight: 1.6, color: C.muted, margin: "32px 0 0" }}>
          HBC USA Inc. is an Equal Opportunity Employer. All qualified applicants will receive consideration for
          employment without regard to race, color, religion, sex, sexual orientation, gender identity, national origin,
          disability or veteran status.
        </p>
      </div>
    </section>
  );
}
