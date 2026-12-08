# Notes for coding agents

- Scope experimental homepage palette tokens to the route-aware `.landing-theme` wrapper; shared navigation and footer inherit the trial only on the homepage, keeping other pages unchanged.
- Deploys are prebuilt to Vercel (see SECURITY_AUDIT.md §10); `vercel.json` is ignored, so HTTP headers live in `src/lib/security-headers.ts`.
