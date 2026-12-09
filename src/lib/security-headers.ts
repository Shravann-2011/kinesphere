/* HTTP security headers for every server-rendered response.
   Applied in src/server.ts so they travel with the app to any host
   (Vercel prebuilt output ignores vercel.json).

   Sources allowed by the CSP were taken from what the site actually loads:
   - Google Fonts stylesheet + font files (src/routes/__root.tsx)
   - Google Maps embed iframe (src/routes/contact-us.tsx)
   - Google Apps Script web app that receives form submissions
     (src/lib/enquiry.ts); it answers from script.googleusercontent.com
   - everything else (scripts, images, video) is same-origin.
   'unsafe-inline' for scripts is needed by TanStack Start's inline hydration
   payload and the intro gate script; moving to per-request nonces is tracked
   in SECURITY_AUDIT.md. No user-supplied HTML is ever rendered. */

import { SITE_URL } from "./site-data";

const CSP = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' https://fonts.gstatic.com data:",
  "img-src 'self' data: blob:",
  "media-src 'self' blob:",
  "connect-src 'self' https://script.google.com https://script.googleusercontent.com",
  "frame-src https://www.google.com https://maps.google.com",
  "worker-src 'self' blob:",
  "manifest-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  "upgrade-insecure-requests",
].join("; ");

const PERMISSIONS_POLICY = [
  "accelerometer=()",
  "browsing-topics=()",
  "camera=()",
  "display-capture=()",
  "fullscreen=(self)",
  "geolocation=()",
  "gyroscope=()",
  "magnetometer=()",
  "microphone=()",
  "payment=()",
  "usb=()",
].join(", ");

/** Hosts allowed to be indexed. Everything else (deployment-specific
    *.vercel.app URLs, previews, other mirrors) is served with noindex.
    Update SITE_URL in site-data.ts when a custom domain goes live. */
const INDEXABLE_HOSTS = new Set([new URL(SITE_URL).host]);

const ALLOWED_METHODS = "GET, HEAD";
const MAX_URL_LENGTH = 2048;

/** Requests this static marketing site never needs. Returns a response to
    send instead, or null to let the request through. Production only, so
    Vite dev tooling is untouched. */
export function rejectUnexpectedRequest(request: Request, isProd: boolean): Response | null {
  if (!isProd) return null;
  if (request.url.length > MAX_URL_LENGTH) {
    return plain(414, "URI too long");
  }
  if (request.method !== "GET" && request.method !== "HEAD") {
    const res = plain(405, "Method not allowed");
    res.headers.set("allow", ALLOWED_METHODS);
    return res;
  }
  return null;
}

function plain(status: number, text: string) {
  return new Response(text, {
    status,
    headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store" },
  });
}

export function withSecurityHeaders(
  response: Response,
  request: Request,
  isProd: boolean,
): Response {
  // Copy so headers are mutable even on immutable responses (e.g. redirects).
  const res = new Response(response.body, response);
  const h = res.headers;

  h.set("x-content-type-options", "nosniff");
  h.set("referrer-policy", "strict-origin-when-cross-origin");
  h.set("permissions-policy", PERMISSIONS_POLICY);
  h.set("cross-origin-opener-policy", "same-origin");
  h.set("cross-origin-resource-policy", "same-site");
  h.set("x-dns-prefetch-control", "off");
  h.delete("x-powered-by");

  if (res.status >= 500) h.set("cache-control", "no-store");

  if (isProd) {
    // Dev needs Vite's inline HMR scripts, so CSP and framing rules apply to
    // production builds only.
    h.set("content-security-policy", CSP);
    h.set("x-frame-options", "DENY");

    const url = new URL(request.url);
    const proto = request.headers.get("x-forwarded-proto") ?? url.protocol.replace(":", "");
    if (proto === "https") {
      h.set("strict-transport-security", "max-age=63072000; includeSubDomains");
    }
    const host = request.headers.get("x-forwarded-host") ?? url.host;
    if (!INDEXABLE_HOSTS.has(host)) {
      h.set("x-robots-tag", "noindex, nofollow");
    }
  }
  return res;
}
