#!/usr/bin/env node
/* Lightweight security regression checks for a LOCAL production build.
   Usage:
     NITRO_PRESET=node-server npx vite build
     PORT=3999 node .output/server/index.mjs &
     node scripts/security-check.mjs http://localhost:3999
   Never point this at the live site: it sends deliberately invalid requests. */

const base = (process.argv[2] ?? "http://localhost:3999").replace(/\/$/, "");
const host = new URL(base).hostname;
if (!["localhost", "127.0.0.1", "[::1]"].includes(host)) {
  console.error(`Refusing to run against ${host}: local builds only.`);
  process.exit(2);
}

let failed = 0;
const ok = (name, cond, detail = "") => {
  console.log(`${cond ? "PASS" : "FAIL"}  ${name}${!cond && detail ? `  (${detail})` : ""}`);
  if (!cond) failed++;
};
const get = (path, init) => fetch(base + path, { redirect: "manual", ...init });

const PAGES = [
  "/",
  "/physiotherapy",
  "/gym",
  "/contact-us",
  "/for-business",
  "/for-good",
  "/services/pediatric-physiotherapy",
  "/privacy-policy",
  "/terms-and-conditions",
  "/medical-disclaimer",
];

// 1. Security headers on every page
for (const p of PAGES) {
  const r = await get(p);
  const h = r.headers;
  const csp = h.get("content-security-policy") ?? "";
  ok(`${p} returns 200`, r.status === 200, String(r.status));
  ok(
    `${p} CSP blocks framing/objects/base`,
    /frame-ancestors 'none'/.test(csp) &&
      /object-src 'none'/.test(csp) &&
      /base-uri 'self'/.test(csp),
    csp,
  );
  ok(`${p} CSP has no wildcard sources`, !/(^|\s)\*(\s|;|$)/.test(csp), csp);
  ok(`${p} nosniff`, h.get("x-content-type-options") === "nosniff");
  ok(`${p} X-Frame-Options DENY`, h.get("x-frame-options") === "DENY");
  ok(`${p} Referrer-Policy`, h.get("referrer-policy") === "strict-origin-when-cross-origin");
  ok(
    `${p} Permissions-Policy denies camera/mic/geo`,
    /camera=\(\)/.test(h.get("permissions-policy") ?? "") &&
      /geolocation=\(\)/.test(h.get("permissions-policy") ?? ""),
  );
  ok(`${p} COOP same-origin`, h.get("cross-origin-opener-policy") === "same-origin");
  ok(`${p} no x-powered-by`, !h.has("x-powered-by"));
  // localhost is not the canonical host, so it must be noindex
  ok(`${p} non-canonical host is noindex`, /noindex/.test(h.get("x-robots-tag") ?? ""));
  await r.arrayBuffer();
}

// 2. Method and request-size handling
for (const m of ["POST", "PUT", "DELETE", "PATCH"]) {
  const r = await get("/", { method: m, body: m === "DELETE" ? undefined : "x" });
  ok(`${m} / rejected with 405`, r.status === 405, String(r.status));
  ok(`${m} / sends Allow header`, (r.headers.get("allow") ?? "").includes("GET"));
}
{
  const r = await get("/?" + "a".repeat(3000));
  ok("over-long URL rejected with 414", r.status === 414, String(r.status));
}

// 3. Unknown routes and errors don't leak internals
{
  const r = await get("/definitely-not-a-page-../../etc/passwd");
  const body = await r.text();
  ok("unknown route returns 404", r.status === 404, String(r.status));
  ok("404 leaks no stack/paths", !/(at \w+ \(|node_modules|\/Users\/|\.tsx?:\d+)/.test(body));
}

// 4. Discovery files
{
  const robots = await (await get("/robots.txt")).text();
  ok(
    "robots.txt allows crawling and lists sitemap",
    /Allow: \//.test(robots) && /Sitemap: https:\/\//.test(robots),
  );
  const sm = await get("/sitemap.xml");
  const xml = await sm.text();
  ok("sitemap.xml served", sm.status === 200 && xml.includes("<urlset"));
  ok(
    "sitemap excludes draft legal pages",
    !/privacy-policy|terms-and-conditions|medical-disclaimer/.test(xml),
  );
}

// 5. Draft legal pages are noindex and linked from the footer
{
  for (const p of ["/privacy-policy", "/terms-and-conditions", "/medical-disclaimer"]) {
    const html = await (await get(p)).text();
    ok(`${p} has robots noindex meta`, /<meta[^>]+name="robots"[^>]+noindex/.test(html));
  }
  const home = await (await get("/")).text();
  ok("footer links to privacy policy", home.includes('href="/privacy-policy"'));
  ok(
    "homepage has JSON-LD without ratings",
    home.includes("application/ld+json") && !/aggregateRating|"review"/i.test(home),
  );
}

// 6. No source maps or obvious secrets in public assets
{
  const home = await (await get("/")).text();
  const assets = [...new Set([...home.matchAll(/\/assets\/[\w.-]+\.js/g)].map((m) => m[0]))];
  let maps = 0;
  let secrets = 0;
  for (const a of assets) {
    const js = await (await get(a)).text();
    if (/sourceMappingURL=/.test(js)) maps++;
    if (/VERCEL_OIDC_TOKEN|sk_live_|AKIA[0-9A-Z]{16}|-----BEGIN [A-Z ]*PRIVATE KEY/.test(js))
      secrets++;
  }
  ok(`no source maps referenced (${assets.length} scripts)`, maps === 0);
  ok("no secrets in public scripts", secrets === 0);
}

console.log(failed ? `\n${failed} check(s) failed` : "\nAll checks passed");
process.exit(failed ? 1 : 0);
