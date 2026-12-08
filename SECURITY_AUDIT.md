# Kinesphere: security and privacy audit

Audit date: 29 November 2026 (updated the same day: Lovable removed, DPDP Rules alignment) · Scope: this repository and the Vercel deployment at
https://kinesphere.vercel.app (read-only header check only; no testing against production).

Status labels: **Implemented** (code changed here) · **Verified** (tested locally) ·
**Requires Manual Setup** · **Requires Owner Input** ·
**Pending** · **Not Applicable**.

This report does not claim the site is fully secure or legally compliant. It records what
was found, what changed, and what is still open.

---

## 1. Architecture (as found)

| Area | Finding |
|---|---|
| Stack | TanStack Start (React 19, SSR) on a plain Vite 8 config (`vite.config.ts`); Nitro server output (Vercel preset by default); Tailwind v4 |
| Hosting | Vercel, deployed with `vercel deploy --prebuilt`, so `vercel.json` is **not** used |
| Server code | `src/server.ts` (SSR entry and error wrapper) and `src/start.ts` (error middleware). There are **no API routes, server functions, database, authentication, file storage or webhooks** |
| Forms | Booking modal, Contact, For Business and For Good. **None sends data anywhere** (see F-1) |
| Third parties | Google Fonts (CSS and fonts), Google Maps embed (Contact), outbound links to WhatsApp, Instagram and LinkedIn |
| Tracking | **None**: no analytics, pixels, tag managers or advertising scripts. The site sets no cookies (one unused shadcn `sidebar.tsx` would set a UI cookie, but it isn't rendered) |
| Secrets | `.env.local` holds a Vercel CLI OIDC token (git-ignored). The app reads **no** environment variables |

## 2. Findings

| ID | Severity | Finding | Status |
|---|---|---|---|
| F-1 | **High** (trust / data handling) | Booking, Contact and For Good forms show "received" but submit nowhere; For Good also "accepts" a CV file that never leaves the browser. Patients may believe an appointment is requested. For Business opens the visitor's email app, which works | **Pending.** Needs a decision on a form backend (see §8) |
| F-2 | **High** (privacy, children) | For Good accepts applicants from age 5; DPDP requires verifiable parent or guardian consent for under-18s outside healthcare | **Owner decision (29 Nov 2026): no parent or guardian step.** Guardian fields and wording removed from For Good, booking and the Privacy Policy. Risk accepted by the owner; options are restricting For Good to 18+ or reinstating the step |
| F-3 | Medium | No Content-Security-Policy, framing protection, Permissions-Policy, Referrer-Policy or nosniff on HTML responses (only Vercel's default HSTS) | **Implemented and Verified** |
| F-4 | Medium | No privacy policy, terms, medical disclaimer or grievance contact | **Implemented** as drafts; **Requires Owner Input** |
| F-5 | Medium | `zod@3.25.76` (direct dependency) has GHSA-mrhx-c7xc-m3w5 (High, memory exhaustion); fix only in zod 4 (major). zod is **not imported anywhere** in `src` and isn't in the public bundle, so runtime exposure is negligible | **Pending**: recommend removing `zod` and `@hookform/resolvers` (both unused). Not done: updating `bun.lock` needs a `bun install`, which isn't available on this machine |
| F-6 | Low | `minimatch@10.2.6` (eslint toolchain only) GHSA-g3hv-75wg-m249, moderate ReDoS; dev-only | Pending (update with the next dependency refresh) |
| F-7 | Low | Server accepted any HTTP method and URL length for a GET-only site | **Implemented and Verified** (405 / 414) |
| F-8 | Low | Deployment-specific `*.vercel.app` URLs are indexable duplicates; no robots.txt or sitemap; relative canonical and og:url | **Implemented and Verified** |
| F-9 | Low | Form inputs had no length limits; For Good upload checked size but not type on drag-and-drop | **Implemented** (client-side only, because there is no server to validate) |
| F-10 | Low | No `security.txt` / `SECURITY.md`; no dependency monitoring | `SECURITY.md` and Dependabot **Implemented**; `security.txt` drafted, **Requires Owner Input** |
| F-11 | Info | Testimonial videos, patient photos and the parent testimonial need documented publication consent | **Requires Owner Input** |

Confirmed already fine: HTTPS with HSTS (Vercel default, verified on the live site); all
`target="_blank"` links use `rel="noreferrer"`; no `dangerouslySetInnerHTML` except a
constant inline script; no user input is rendered as HTML; no open redirects (no redirect
parameters exist); no source maps or secrets in the public build; production errors show a
generic page without stack traces.

## 3. Changes made

### Security headers (Implemented, Verified locally)
`src/lib/security-headers.ts`, applied to every SSR response in `src/server.ts`:
- **CSP** (enforced). Only self, Google Fonts and Google Maps frames; `object-src 'none'`,
  `base-uri 'self'`, `form-action 'self'`, `frame-ancestors 'none'`,
  `upgrade-insecure-requests`. `script-src` keeps `'unsafe-inline'` because TanStack Start
  emits inline hydration scripts. Moving to nonces is **Pending** (see §9).
- Also set: `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`,
  `Referrer-Policy: strict-origin-when-cross-origin`, a restrictive `Permissions-Policy`
  (camera, mic, geolocation, payment, topics off; fullscreen self), COOP `same-origin`,
  CORP `same-site`, and HSTS on HTTPS.
- `X-Robots-Tag: noindex` on any host other than the canonical one (`SITE_URL`).
- `Cache-Control: no-store` on 5xx responses; `x-powered-by` removed.
- Production only: methods other than GET/HEAD get 405; URLs over 2048 characters get 414.
- CSP and framing apply to **production builds only**, so Vite HMR keeps working in
  development.

### Forms (Implemented; client-side only)
- Length limits on every text field; For Good file type is checked on drag-and-drop too.
- Short privacy notes with a Privacy Policy link on all four forms. Booking now asks people
  not to share reports or detailed medical history.
- Not done, because nothing reaches a server: server validation, rate limiting, honeypot or
  Turnstile, CSRF tokens. All belong with the backend (§8).

### Legal and trust pages (Implemented; Requires Owner Input)
- New pages:
  - `/privacy-policy`, which includes the cookies, children's data, grievance and DPDP rights sections.
  - `/terms-and-conditions`
  - `/medical-disclaimer`
- All three use the shared `src/components/legal-page.tsx` layout.
- Each page shows a visible "Draft" note and carries `noindex`. They are left out
  of the sitemap until signed off.
- Facts only the business can supply are highlighted as "to be confirmed".
- Footer links added: Privacy, Terms, Medical disclaimer and Cookies (which goes to `#cookies`).
- A separate `/cookie-policy` page was not created, because the site sets no cookies. The
  Cookies section of the privacy policy covers Google Maps and the intro's session flag.
- No cookie banner is needed, for the same reason. Add consent before any analytics is introduced.

### Discovery, SEO and repo hygiene
- `public/robots.txt` allows all crawling and points to the sitemap. AI crawlers aren't treated
  separately; that decision is **Requires Owner Input**.
- `public/sitemap.xml` lists the 15 public pages.
- Canonical and `og:url` are now absolute, built from `SITE_URL` in `src/lib/site-data.ts`.
- `MedicalBusiness` JSON-LD on the home page uses only facts the site already publishes,
  with no ratings or reviews.
- `SECURITY.md` added, plus a draft `security/security.txt.draft` (RFC 9116), not yet published.
- `.env.example` uses placeholders only.
- `.gitignore` now allows `.env.example` and ignores keys, `.npmrc`, database dumps and local
  Playwright output.
- `.github/dependabot.yml` sets up weekly update PRs, with minor and patch updates grouped.
- `scripts/security-check.mjs` is a regression test that only runs against localhost.

### Unrelated work in the same batch (not part of the audit)
- New 16:9 landing transition (`src/components/intro-splash.tsx`, `src/assets/intro-endslide.mp4`, 1 MB).
- Gym background and Adaram photo, the lighter hero overlay, and the mobile scroll fix from earlier today.

### Lovable removed (Implemented, Verified)
- **Build:** `vite.config.ts` is now a plain Vite + TanStack Start config, with the same plugins
  minus the Lovable sandbox, editor and asset-proxy tooling. Production builds default to the
  Vercel preset.
- **Deleted:** `.lovable/`, `src/lib/lovable-error-reporting.ts` (and its call in `__root.tsx`),
  and seven `src/assets/*.asset.json` files that pointed at Lovable-hosted `/__l5e/` URLs.
- **Dependencies:** `@lovable.dev/vite-tanstack-config` removed from `package.json` and
  `bun.lock`, Lovable's npm mirror URLs removed from `bun.lock`, and the Lovable allow-list
  removed from `bunfig.toml`.
- **Docs:** the Lovable block removed from `AGENTS.md`.
- **For Business brochure:** the only used Lovable asset was a PDF that already returned 404.
  "Download Brochure" is now "Request Brochure", an email link, until the PDF is supplied
  (constant `BROCHURE_HREF` in `src/routes/for-business.tsx`).
- **Effect:** this project no longer works in the Lovable editor and won't sync with it.
- **Backup:** a copy of every removed file is in the session scratchpad. Ask Claude if you need
  it restored.
- **Next `bun install`:** it will prune two packages the wrapper alone depended on
  (`@tanstack/devtools-vite`, `lightningcss`).

## 4. Files

- **Created:**
  - `src/lib/security-headers.ts`
  - `src/components/consent-notice.tsx`
  - `src/components/legal-page.tsx`
  - `src/routes/privacy-policy.tsx`
  - `src/routes/terms-and-conditions.tsx`
  - `src/routes/medical-disclaimer.tsx`
  - `public/robots.txt`
  - `public/sitemap.xml`
  - `SECURITY.md`
  - `security/security.txt.draft`
  - `.env.example`
  - `.github/dependabot.yml`
  - `scripts/security-check.mjs`
  - `SECURITY_AUDIT.md`
  - `src/assets/intro-endslide.mp4`
  - `src/assets/intro-endslide-poster.jpg`
- **Modified:**
  - `src/server.ts`
  - `vite.config.ts`, `package.json`, `bun.lock`, `bunfig.toml`, `AGENTS.md`, `src/routes/__root.tsx` (Lovable removal)
  - `src/lib/site-data.ts`
  - `src/components/footer.tsx`
  - `src/components/booking-modal.tsx`
  - `src/components/for-good-form.tsx`
  - `src/components/intro-splash.tsx`
  - `src/routes/contact-us.tsx`
  - `src/routes/for-business.tsx`
  - `src/routes/index.tsx`
  - `src/styles.css`
  - `.gitignore`
  - all route files (absolute canonical URLs)
- **Now unused, kept:** `src/assets/intro-logo.mp4` and `src/assets/intro-logo-poster.jpg`. They are safe to delete.

## 5. Tests and results (29 Nov 2026, local only)

| Check | Result |
|---|---|
| `tsc --noEmit` | Pass, 0 errors |
| ESLint on new files | Pass (2 fast-refresh warnings in `legal-page.tsx`). Older files such as `footer.tsx` and `for-good-form.tsx` have existing Prettier-formatting errors that weren't reformatted, to keep the diff small |
| Production build (`NITRO_PRESET=vercel`) | Pass |
| `node scripts/security-check.mjs http://localhost:3999` on a local production build | **121/121 pass**: headers on 10 pages, 405/414 handling, a 404 with no leaks, robots and sitemap, noindex on drafts, footer links, JSON-LD, no source maps or secrets |
| Browser run of 18 pages on that build, desktop and 390 px phone | 0 CSP violations, 0 console errors. Fonts, Google Map, videos and intro all work |
| Secret scan of `.vercel/output/static` and the build output | No matches |
| Dependency audit (OSV database, 424 installed packages) | 2 advisories: F-5 and F-6 |
| Existing automated tests | None exist in the repo |

Not tested: real form delivery (none exists) and real iOS or Android devices.

## 6. DPDP Act 2023 and DPDP Rules 2025 readiness

**Sources read (official):**
- The [PIB press release of 14 Nov 2025](https://www.pib.gov.in/PressReleasePage.aspx?PRID=2190014&reg=3&lang=2).
- The [PIB explainer PDF of 17 Nov 2025](https://static.pib.gov.in/WriteReadData/specificdocs/documents/2025/nov/doc20251117695301.pdf).

**What those sources confirm:**
- The Rules were notified on 14 November 2025, with an 18-month phased compliance timeline.
- Consent notices must be standalone, clear and simple, and state the specific purpose.
- Data fiduciaries must display a contact (designated officer or DPO) for data questions.
- Access, correction, update and erasure requests, and nominations, must be answered within 90 days at most.
- Breach notices to the people affected must be prompt and in plain language, covering the nature
  of the breach, likely consequences, steps taken and a contact for help.
- Processing children's data needs verifiable parent or guardian consent, with limited exemptions
  for healthcare, education and real-time safety.
- Complaints go online to a digital Data Protection Board; appeals go to TDSAT.

**Not yet confirmed:**
- The full gazette text on meity.gov.in couldn't be opened from this environment; the site serves
  it as a download.
- Still to check against that text (no lawyer is legally required; the owner decided on 29 Nov 2026 not to use one):
  - the exact rule numbers and per-rule commencement dates (most duties are expected around May 2027);
  - the 72-hour breach report to the Board;
  - the one-year log retention;
  - the wording of the healthcare exemption in the schedule.

| Requirement (Rules 2025) | What the site does now | Status |
|---|---|---|
| Standalone, specific consent notice | Each form shows its own notice. It states the purpose ("arrange and confirm this appointment", "reply to this enquiry", "review this application"), how to withdraw, rights, and how to complain to the Board, with an **unticked** required checkbox (`src/components/consent-notice.tsx`). The form won't send without it | **Implemented, Verified** (booking, contact, For Good). For Business is a notice only, because the visitor's own email app sends it |
| Withdrawal as easy as giving consent | The policy says to write to the contact at any time | Implemented; the process **Requires Owner Input** |
| Published contact for data questions | Privacy policy "Contact and grievances", linked from the footer | Implemented; the named person **Requires Owner Input** |
| Rights requests answered within 90 days | The policy explains how to ask (subject "Data request", identifiers) and commits to 90 days | Implemented (text); the operational process **Requires Owner Input** |
| Grievances, Board complaint and TDSAT appeal | In the policy | Implemented |
| Breach notice in plain language | New "If something goes wrong" section lists the required contents | Implemented (text); the response plan is in §7 |
| Children: verifiable parent or guardian consent | Booking is a healthcare service (exempt). For Good: no guardian step, by owner decision on 29 Nov 2026 | **Not implemented (owner decision)**. See F-2 |
| No tracking or profiling of children | No analytics or advertising anywhere | Verified |
| Data minimisation | Booking asks for no reports or history; length limits on fields | Implemented |
| Security safeguards, logging and retention | Headers and hygiene done. Log retention needs a backend (Vercel's default log retention is short) | **Pending** with the form backend |
| Processor transparency | Vercel, Google Fonts and Google Maps listed; form processor still to be confirmed | Pending |
| Consent Managers | Optional for a small clinic site; not used | Not Applicable for now |

Not assessed as applicable: HIPAA and GDPR (no evidence of US or EU targeting), ISO 27001.
Nothing on the site claims these.

## 7. Monitoring and incident response (lightweight)

- **Errors:** SSR errors already go to `console.error` and appear in Vercel → Logs. Don't add
  paid monitoring without approval.
- **Uptime:** a free external uptime check on `/` (for example UptimeRobot) is optional and
  **Requires Manual Setup**.
- **Form abuse:** once a backend exists, log rejected submissions with a timestamp, reason and
  request ID only, never form contents.
- **Incident steps:**
  1. Contain: roll back the deployment or disable the form.
  2. Assess what data was affected.
  3. Notify the owner and grievance officer.
  4. Notify affected people and the Data Protection Board as the DPDP Rules require.
  5. Rotate credentials.
  6. Record the incident.

## 8. Business owner decisions and inputs needed

1. **Form backend (F-1).** Choose one:
   - a server route that emails or forwards to a clinic inbox, CRM or booking system, with
     server-side validation, rate limiting, a honeypot and consent records;
   - or change the forms to "send via WhatsApp/email" like For Business.
   Then confirm the provider and data location.
2. Legal entity name and address, grievance officer name and dedicated email, request response time.
3. Retention periods for enquiries, appointment requests and applications.
4. Security contact for `security.txt` and `SECURITY.md`.
5. Consent records for testimonials and patient or child photos.
6. AI-crawler policy, for example whether to block GPTBot or CCBot in `robots.txt`.
7. Custom domain: if one goes live, update `SITE_URL`, `robots.txt` and `sitemap.xml`,
   otherwise the new domain is served `noindex`.
8. Approve removing the unused `zod` and `@hookform/resolvers` (F-5).

Removed from the Terms at the owner's request (29 Nov 2026): the fees, cancellation and refund
blank, the liability clause and the courts clause.

## 9. Manual Vercel and account checklist (Requires Manual Setup)

- [ ] Turn on 2FA on the Vercel account. The CLI warns that it is off. Do the same for the
      GitHub account.
- [ ] Deployment Protection: turn on Vercel Authentication for **preview** deployments.
- [ ] Firewall: keep the free-tier DDoS mitigation and Bot Protection on. Add a WAF rate-limit
      rule for POST once a form endpoint exists. Check plan limits before enabling anything paid.
- [ ] Spend management: set a usage alert or hard limit.
- [ ] Environment variables: mark future secrets **Sensitive** and scope them to
      Production/Preview separately; never use a `VITE_` prefix for secrets.
- [ ] Team access: least privilege; remove unused members and tokens.
- [ ] GitHub: enable secret scanning, push protection, Dependabot alerts and private
      vulnerability reporting.
- [ ] Later: switch CSP `script-src` to nonces when TanStack Start's nonce support is adopted,
      then drop `'unsafe-inline'`.

## 10. Deploy and roll back

```bash
rm -rf .vercel/output && NITRO_PRESET=vercel npx vite build
npx -y vercel@latest deploy --prebuilt --prod --yes
```

- **Before deploying:** run the local check in `scripts/security-check.mjs` (its header
  explains how).
- **After deploying:** request the live pages once to check the headers (no scanning).
- **Rollback:** Vercel dashboard → Deployments → previous deployment → "Promote to Production"
  (or `npx vercel rollback`).
