import { z } from "@/lib/zod";

/* ---------------------------------- STEP CONFIG ---------------------------------- */
// translation keys (careers.apply.*)
export const STEPS = ["stepPersonal", "stepReview"] as const;
export const currencies = ["EUR", "USD"] as const;

/* ---------------------------------- COUNTRY CODES ---------------------------------- */
export const countryCodes = [
  { code: "+1", country: "United States", flag: "🇺🇸", countryCode: "US" },
  { code: "+1", country: "Canada", flag: "🇨🇦", countryCode: "CA" },
  { code: "+44", country: "United Kingdom", flag: "🇬🇧", countryCode: "GB" },
  { code: "+43", country: "Austria", flag: "🇦🇹", countryCode: "AT" },
  { code: "+49", country: "Germany", flag: "🇩🇪", countryCode: "DE" },
  { code: "+33", country: "France", flag: "🇫🇷", countryCode: "FR" },
  { code: "+39", country: "Italy", flag: "🇮🇹", countryCode: "IT" },
  { code: "+34", country: "Spain", flag: "🇪🇸", countryCode: "ES" },
  { code: "+31", country: "Netherlands", flag: "🇳🇱", countryCode: "NL" },
  { code: "+32", country: "Belgium", flag: "🇧🇪", countryCode: "BE" },
  { code: "+41", country: "Switzerland", flag: "🇨🇭", countryCode: "CH" },
  { code: "+45", country: "Denmark", flag: "🇩🇰", countryCode: "DK" },
  { code: "+46", country: "Sweden", flag: "🇸🇪", countryCode: "SE" },
  { code: "+47", country: "Norway", flag: "🇳🇴", countryCode: "NO" },
  { code: "+48", country: "Poland", flag: "🇵🇱", countryCode: "PL" },
  { code: "+351", country: "Portugal", flag: "🇵🇹", countryCode: "PT" },
  { code: "+353", country: "Ireland", flag: "🇮🇪", countryCode: "IE" },
  { code: "+61", country: "Australia", flag: "🇦🇺", countryCode: "AU" },
  { code: "+64", country: "New Zealand", flag: "🇳🇿", countryCode: "NZ" },
  { code: "+91", country: "India", flag: "🇮🇳", countryCode: "IN" },
  { code: "+86", country: "China", flag: "🇨🇳", countryCode: "CN" },
  { code: "+81", country: "Japan", flag: "🇯🇵", countryCode: "JP" },
  { code: "+82", country: "South Korea", flag: "🇰🇷", countryCode: "KR" },
  { code: "+65", country: "Singapore", flag: "🇸🇬", countryCode: "SG" },
  { code: "+971", country: "UAE", flag: "🇦🇪", countryCode: "AE" },
] as const;

/* ---------------------------------- ZOD SCHEMAS ---------------------------------- */
export const personalSchema = z.object({
  name: z.string().min(2, "errors.name"),
  email: z.string().email("errors.email"),
  phoneCountryCode: z.string().min(1, "errors.phoneCode"),
  phone: z
    .string()
    .min(1, "errors.phoneRequired")
    .regex(
      /^[0-9\s\-().]+$/,
      "errors.phoneInvalid"
    ),
  profile: z
    .string()
    .url("errors.url")
    .optional()
    .or(z.literal("")),
  addressStreet: z.string().min(2, "errors.street"),
  addressLine2: z.string().optional().or(z.literal("")),
  addressCity: z.string().min(1, "errors.city"),
  addressRegion: z.string().optional().or(z.literal("")),
  addressPostal: z.string().min(1, "errors.postal"),
  addressCountry: z.string().min(1, "errors.country"),
});

export const experienceSchema = z.object({
  yearsExperience: z.preprocess(
    (v) => (v === "" || v == null ? undefined : Number(v)),
    z.number().int().min(0).optional()
  ),
  earliestStart: z.string().optional().or(z.literal("")),
  noticePeriod: z.string().optional().or(z.literal("")),
  salaryCurrency: z.enum(currencies).optional(),
  salary: z.preprocess(
    (v) => (v === "" || v == null ? undefined : Number(v)),
    z.number().min(0).optional()
  ),
  workAuthorization: z
    .enum([
      "Citizen / Permanent resident",
      "Work visa / Permit",
      "Require sponsorship",
      "Other / Not sure",
    ])
    .optional(),
  relocate: z
    .enum(["Open to relocate", "Maybe, case-by-case", "Not at this time"])
    .optional(),
  travel: z.enum(["Up to 25%", "Up to 50%", "Up to 75%", "100%+"]).optional(),
});

export const skillsSchema = z.object({
  driversLicense: z.enum(["Yes", "No"]).optional(),
  languages: z.string().optional().or(z.literal("")),
  skills: z.array(z.string()).optional().default([]),
  notes: z.string().optional().or(z.literal("")),
});

export const documentsSchema = z.object({
  coverLetter: z.string().optional().or(z.literal("")),
  cv: z.any().refine((fl) => fl && fl.length && fl[0], "errors.cv"),
  files: z.any().optional(),
});

export const consentSchema = z.object({
  consentContact: z.literal(true, { message: "errors.consentContact" }),
  consentData: z.literal(true, { message: "errors.consentData" }),
  signature: z.string().min(2, "errors.signature"),
});

export const formSchema = personalSchema
  .and(experienceSchema)
  .and(skillsSchema)
  .and(documentsSchema)
  .and(consentSchema);
export type ApplyFormData = z.output<typeof formSchema>;
export type ApplyFormInput = z.input<typeof formSchema>;

/* ------------------------------ STEP → FIELD MAP ------------------------------ */
export const FIELDS_BY_STEP: Record<number, (keyof ApplyFormData | string)[]> = {
  0: [
    "name",
    "email",
    "phoneCountryCode",
    "phone",
    "profile",
    "addressStreet",
    "addressLine2",
    "addressCity",
    "addressRegion",
    "addressPostal",
    "addressCountry",
    "coverLetter",
    "cv",
    "files",
  ],
  1: ["consentContact", "consentData", "signature"],
};
