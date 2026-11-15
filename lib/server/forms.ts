import { NextResponse } from "next/server";
import type { z } from "zod";

/** Validate input against a schema. On failure returns a 400 with the first error message. */
export function parseInput<S extends z.ZodType>(
  schema: S,
  input: unknown
): { data: z.output<S> } | { response: NextResponse } {
  const result = schema.safeParse(input);
  if (result.success) return { data: result.data };
  return {
    response: NextResponse.json(
      { error: result.error.issues[0]?.message ?? "Invalid submission" },
      { status: 400 }
    ),
  };
}

/** Log and return a generic 500 (details only in development). */
export function serverError(label: string, error: unknown): NextResponse {
  console.error(`${label}:`, error);
  const details =
    process.env.NODE_ENV === "development" && error instanceof Error ? error.message : undefined;
  return NextResponse.json(
    { error: "An unexpected error occurred. Please try again later.", details },
    { status: 500 }
  );
}

export const honeypotResponse = () =>
  NextResponse.json({ error: "Invalid submission" }, { status: 400 });
