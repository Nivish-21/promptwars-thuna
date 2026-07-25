import type { NextConfig } from "next";

// AI traffic is proxied server-side: the browser calls /api/ai, never Gemini
// directly, so connect-src stays locked to 'self'. (Web Speech STT streams audio
// to Google via the SpeechRecognition API, which CSP connect-src does not govern.)
//
// Pragmatic CSP for a static-export-free Next app: 'unsafe-inline' is required for
// Next's hydration bootstrap and Tailwind's injected styles. Rendering is text-only
// (no dangerouslySetInnerHTML anywhere), which is the primary XSS defence. Production
// hardening path (per-request nonce via proxy) is noted in the README.
const csp = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  "connect-src 'self'",
  "frame-ancestors 'none'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  // Allow same-origin microphone for opt-in Web Speech STT; deny camera/geolocation.
  {
    key: "Permissions-Policy",
    value: "camera=(), geolocation=(), microphone=(self)",
  },
  {
    key: "Strict-Transport-Security",
    value: "max-age=31536000; includeSubDomains",
  },
];

const nextConfig: NextConfig = {
  // Pin the workspace root: a stray lockfile in the parent directory otherwise
  // makes Turbopack infer /Users/nivish as the root instead of this project.
  turbopack: {
    root: __dirname,
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default nextConfig;
