# MCPcop website: technical spec

**Current frontend (December 2026):** The approved case-file redesign in `DESIGN.md` supersedes the original visual stack, `Scene.tsx`, and WebGL acceptance checks below. The production frontend uses Next.js App Router, TypeScript, Tailwind/CSS and self-hosted fonts. The navbar has a deep-evergreen top state and a dark glass pill after scroll. Pinned snapshot cards show the revision, finding-entry count, severity split, unique rule types and the 8-file coverage cap. Test the snapshot handoff, all three tester inputs, keyboard access, reduced motion and the 1440/768/390/360 layouts. The original tester, build and performance requirements still apply.

## Historical stack (superseded; retained for context)
Next.js (App Router, TypeScript), Tailwind CSS, three, @react-three/fiber, @react-three/drei, gsap (ScrollTrigger), lenis. The current build does not use the 3D dependencies; see `site/package.json` for the actual stack. Any new dependency needs a reason in CHANGELOG.md. Deploy target: Vercel with Root Directory `site`.

## Layout
```
site/
  app/            layout.tsx, page.tsx, globals.css
  app/api/inspect/route.ts      server URL inspection (TESTER_SPEC.md)
  app/api/repo/route.ts         bounded GitHub repository inspection
  components/     Navbar, Sections, CaseFile, ReviewMap, Copy, Tester, Results
  lib/            content.ts (ALL copy, links, install lines)
                  scan.ts, analyze.ts, inspect.ts, github.ts, repo.ts, ssrf.ts
                  snapshots.ts, risk-rules.json (synced)
  scripts/        sync-rules.mjs (copies ../skills/mcp-audit/rules/risk-rules.json and ../examples/*.json into site/)
  tests/          analysis, parity, render, repo, ssrf tests; browser.mjs
  public/         mcpcop-skills.tgz, examples/, fonts/
```
`package.json` scripts: `prebuild` and `predev` run `sync-rules`; `test` runs the unit tests; `test:browser` runs the Playwright suite; `build` creates the production build.

## Historical 3D scene (`Scene.tsx`; not in the current build)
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
`npm test` (19 tests) and `npm run build` pass, `npm run test:browser` passes at 1440/768/390/360, the snapshot handoff and all three tester inputs are checked, Graphify and CHANGELOG.md are current.
