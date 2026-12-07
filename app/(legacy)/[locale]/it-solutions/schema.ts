import { type FieldPath } from "react-hook-form";
import { z } from "@/lib/zod";

/**
 * ============================================
 *  Multi-Step Animated Project Request Form
 * ============================================
 * ✅ Validation only on blur (and on Next)
 * ✅ Step-scoped “Next” enable via silent Zod checks
 * ✅ Stable motion keys (no focus loss)
 * ✅ Animated gradient background + glass card
 */

// ---------------- Schema ----------------
// (kept messages static to avoid hook usage outside components)
export const projectSchema = z.object({
  // Step 1 — Client Info
  fullName: z.string().min(2, "Please enter your full name"),
  company: z.string().min(2, "Please enter your company name"),
  email: z.string().email("Enter a valid email"),
  phone: z.string().optional(),
  country: z.string().min(2, "Select your country"),

  // Step 2 — Project Overview
  projectType: z.string().min(2, "Select a project type"),
  brief: z.string().min(20, "Provide at least 20 characters"),
  goals: z.string().min(10, "List your main project goals"),
  expectedUsers: z.string().optional(),

  // Step 3 — Scope & Timeline
  features: z.array(z.string()).min(1, "Select at least one feature"),
  deadline: z.string().optional(),
  timelineFlex: z.enum(["strict", "target", "open"]).default("target"),

  // Step 4 — Budget & Success
  budget: z.enum(["<10k", "10–30k", "30–80k", "80–200k", ">200k"]).optional(),
  procurement: z.enum(["Startup", "B2B", "Enterprise", "B2G"]).optional(),
  success: z.string().min(10, "Describe your success criteria"),
  risks: z.string().optional(),

  // Step 5 — Integrations & Security
  integrations: z.array(z.string()).optional().default([]),
  auth: z
    .enum(["None", "Email/Password", "SSO/SAML", "OAuth"])
    .default("Email/Password"),
  compliance: z.array(z.string()).optional().default([]),
  residency: z.enum(["EU", "US", "MENA", "Any"]).default("EU"),

  // Step 6 — Consent
  consent: z
    .boolean()
    .refine((v) => v === true, { message: "You must agree to continue" }),
});

export type ProjectRequestForm = z.output<typeof projectSchema>;
export type ProjectRequestInput = z.input<typeof projectSchema>;

// ---------------- Steps (keys only; labels via t) ----------------
export const steps = [
  { key: "client" },
  { key: "overview" },
  { key: "scope" },
  { key: "budget" },
  { key: "security" },
  { key: "review" },
] as const;

export type StepKey = (typeof steps)[number]["key"];

// ---------- TOP-LEVEL keys for Zod (no nested FieldPath) ----------
export type TopKey = Extract<keyof ProjectRequestForm, string>;
export const stepTopKeys: Record<StepKey, readonly TopKey[]> = {
  client: ["fullName", "company", "email", "country"],
  overview: ["projectType", "brief", "goals", "expectedUsers"],
  scope: ["features", "deadline", "timelineFlex"],
  budget: ["budget", "procurement", "success", "risks"],
  security: ["integrations", "auth", "compliance", "residency"],
  review: ["consent"],
};

// ---------- Casted version for RHF .trigger (FieldPath[]) ----------
export type FP = FieldPath<ProjectRequestForm>;
export const stepFieldsRHF = stepTopKeys as Record<StepKey, readonly FP[]>;

// Per-step Zod schemas for silent canNext checks
export const stepSchemas = {
  client: projectSchema.pick({
    fullName: true,
    company: true,
    email: true,
    country: true,
  }),
  overview: projectSchema.pick({
    projectType: true,
    brief: true,
    goals: true,
    expectedUsers: true,
  }),
  scope: projectSchema.pick({
    features: true,
    deadline: true,
    timelineFlex: true,
  }),
  budget: projectSchema.pick({
    budget: true,
    procurement: true,
    success: true,
    risks: true,
  }),
  security: projectSchema.pick({
    integrations: true,
    auth: true,
    compliance: true,
    residency: true,
  }),
  review: projectSchema.pick({ consent: true }),
} satisfies Record<StepKey, z.ZodTypeAny>;

// Utility: pick values by keys (top-level only)
export function pickValues<T extends object, K extends readonly (keyof T)[]>(
  obj: T,
  keys: K
): Pick<T, K[number]> {
  const out = {} as Pick<T, K[number]>;
  keys.forEach((k) => {
    out[k] = obj[k];
  });
  return out;
}

// ---------------- Presets (labels via t inside components) ----------------
export const FEATURES = [
  "User Auth / SSO",
  "Admin Panel",
  "E-commerce / Payments",
  "Subscriptions / Billing",
  "Realtime Chat / Notifications",
  "Analytics Dashboard",
  "Mobile App",
  "AI Assistant / RAG",
  "Web3 Wallet / Tokens",
  "3rd-party Integrations",
] as const;

export const INTEGRATIONS = [
  "Salesforce",
  "HubSpot",
  "SAP",
  "Stripe",
  "PayPal",
  "Plaid",
  "Auth0",
  "Okta",
  "AWS",
  "GCP",
  "Azure",
] as const;

export const COMPLIANCE = ["GDPR", "ISO 27001", "SOC 2", "HIPAA", "PCI DSS"] as const;

// ---------------- Helper UI ----------------
