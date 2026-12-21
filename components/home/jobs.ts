import { EMAIL } from "@/lib/company";

/** Open positions – used by <OpenPositions /> and by the JobPosting JSON-LD. */
export type Job = {
  title: string;
  location: string;
  summary: string;
  /** Longer description for Google Jobs; falls back to `summary`. */
  seoSummary?: string;
  tasks: string[];
  requirements: string[];
};

export const JOBS: Job[] = [
  {
    title: "Industrial Mechanic",
    location: "Dallas, TX · Field-based",
    summary:
      "Install, maintain and relocate production equipment at customer plants — from conveyors and hydraulics to complete assembly lines.",
    tasks: [
      "Preventive and corrective maintenance on industrial machinery",
      "Mechanical assembly, alignment and installation of new equipment",
      "Hydraulic and pneumatic troubleshooting and repair",
      "Disassembly, relocation and reassembly of production lines",
      "Welding and fabrication as needed on site",
    ],
    requirements: [
      "Completed apprenticeship or 3+ years as industrial mechanic / millwright",
      "Able to read mechanical drawings and schematics",
      "Experience with hydraulics, pneumatics and power transmission",
      "OSHA 10/30 or willingness to obtain",
      "Valid driver's license; willing to travel to project sites",
    ],
  },
  {
    title: "Industrial Electrician",
    location: "Dallas, TX · Field-based",
    summary:
      "Wire, commission and troubleshoot the electrical side of production lines, control cabinets and industrial facilities.",
    tasks: [
      "Install and wire control panels, motors, drives and field devices",
      "Troubleshoot electrical faults on machines and production lines",
      "Commission new equipment and support start-up",
      "Work to NEC and NFPA 70E requirements, incl. lockout/tagout",
      "Document work in service reports",
    ],
    requirements: [
      "Journeyman license or equivalent industrial experience",
      "Solid knowledge of 480V three-phase systems, VFDs and motor controls",
      "Able to read electrical schematics",
      "NFPA 70E awareness; OSHA 10/30 a plus",
      "Valid driver's license; willing to travel to project sites",
    ],
  },
  {
    title: "PLC Programmer (Siemens S7)",
    location: "Dallas, TX · Field & office",
    summary:
      "Program, modify and commission Siemens S7 automation systems for new machines, retrofits and line relocations.",
    seoSummary:
      "Program, modify and commission Siemens S7 automation systems (TIA Portal, S7-1200/1500, S7-300/400, WinCC) for new machines, retrofits and line relocations.",
    tasks: [
      "Develop and modify PLC programs in Siemens TIA Portal (S7-1200/1500) and STEP 7 (S7-300/400)",
      "Create and adapt HMI screens (WinCC)",
      "Commission machines on site and support start-up",
      "Troubleshoot automation, drives and network issues (PROFINET / PROFIBUS)",
      "Document programs and changes",
    ],
    requirements: [
      "Degree or training in automation, electrical or mechatronics engineering",
      "3+ years of hands-on Siemens S7 programming",
      "Experience with TIA Portal and WinCC; safety PLCs a plus",
      "Comfortable on the shop floor and with customers",
      "Willing to travel to project sites; German language a plus",
    ],
  },
  {
    title: "Office Administrator",
    location: "Dallas, TX · On-site office",
    summary:
      "Keep our Dallas office running — scheduling, customer communication and back-office support for our field teams.",
    tasks: [
      "Coordinate technician schedules and job assignments in HBC Field",
      "Handle customer calls, emails and quote requests",
      "Prepare quotes, invoices and service documentation",
      "Manage purchasing, supplier contacts and office supplies",
      "Support HR onboarding and travel arrangements",
    ],
    requirements: [
      "2+ years of office or administrative experience",
      "Strong communication skills in English; German a plus",
      "Confident with Microsoft Office / Google Workspace",
      "Organized, reliable and detail-oriented",
      "Experience in an industrial or service company is a plus",
    ],
  },
];

/** mailto: link with a prefilled subject, e.g. "Application: Industrial Mechanic – Dallas, TX". */
export function applyHref(job: Job) {
  const subject = encodeURIComponent(`Application: ${job.title} – Dallas, TX`).replace(/\(/g, "%28").replace(/\)/g, "%29");
  return `mailto:${EMAIL}?subject=${subject}`;
}
