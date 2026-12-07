import { z } from "zod";

// zod 4 probes for `new Function` support (a JIT fast path) the first time a schema is built.
// The probe is caught and falls back safely, but the browser still reports it as a CSP
// `script-src` violation because our policy has no 'unsafe-eval'. Jitless mode skips the probe.
// Import `z` from here, not from "zod", so the setting is applied before any schema exists.
z.config({ jitless: true });

export { z };
