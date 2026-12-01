# MCPcop website: technical spec

**Current frontend (December 2026):** The approved case-file redesign in `DESIGN.md` supersedes the original visual stack, `Scene.tsx`, and WebGL acceptance checks below. The production frontend uses Next.js, TypeScript, Tailwind/CSS and system fonts. Test the interactive report, its handoff to the tester, keyboard access, reduced motion and narrow layouts. The original tester, build and performance requirements still apply.

## Stack (keep it small)
Next.js (App Router, TypeScript), Tailwind CSS, three, @react-three/fiber, @react-three/drei, gsap (ScrollTrigger), lenis. Any other dependency needs a reason in CHANGELOG.md. Deploy target: Vercel with Root Directory `site`.

## Layout
```
site/
  app/            layout.tsx, page.tsx, globals.css
  app/api/inspect/route.ts      server URL inspection (TESTER_SPEC.md)
  components/     Navbar, Hero, Problem, Tester, Recording, Commands, Checks, HowItWorks, Limits, Install, Compare, Faq, Footer, Scene
  lib/            content.ts (ALL copy, links, install lines, video chapters, TODOs)
                  scan.ts (TypeScript port of the scanner), ssrf.ts, risk-rules.json (synced)
  scripts/        sync-rules.mjs (copies ../skills/mcp-audit/rules/risk-rules.json and ../examples/*.json into site/)
  tests/          parity.test.ts, ssrf.test.ts, render.test.ts
  public/         video-demo.mp4, poster.jpg, captions.vtt, examples/
```
`package.json` scripts: `prebuild` and `predev` run `sync-rules`; `test` runs the tests; `build`.

## 3D scene (`Scene.tsx`): one fixed canvas, one scroll value 0..1
Primitive geometry only (extruded shield shape with glassy emerald material, small spheres as MCP nodes, thin lines as links). Soft key light plus emerald rim light, no heavy post-processing. Tiny mouse parallax.

| Stage | Section | Scene |
|---|---|---|
| 1 | Hero | Shield floats center, slow idle rotation |
| 2 | Problem | Shield recedes; many nodes spread, links tangle |
| 3 | Tester | A scan ring sweeps; one node turns amber and is caged (quarantine) |
| 4 | Commands / How it works | Unneeded links fade; a small safe set stays connected |
| 5 | Install | Safe set collapses into a compact shield |

Performance: DPR max 1.5; render only when needed; pause when hidden or off screen; fewer nodes on mobile. Fallback when WebGL is missing or reduced motion is on: static SVG shield on the same gradient.

## Done means
`npm run build` passes, tests pass, Playwright screenshots at 1440px and 390px for every section, fallbacks verified, Lighthouse performance 90+ desktop, Graphify graph and CHANGELOG.md updated.
