# MCPcop design system

The product is a review tool, so the interface reads like a printed inspection report: warm paper, near-black ink, hairline rules, and one restrained emerald. The hero shows real results from a dated repository inspection: pinned revision, rule-match count, severity split, the rule types that matched, and candidate files read against the 8-file cap. A card states that matches are text patterns, not exploits. The link prefills that exact revision in the tester.

The rotation starts with the clean GitHub MCP Server snapshot, then a widely used skill, then the reference servers. A pinned scan is evidence to read, not an accusation against a project. The match count counts finding entries; the rule list is deduplicated by rule ID, so 12 entries can be 4 types. Match rows lead with the rule title; the rule ID and severity are secondary metadata.

## Materials and type

- Warm off-white canvas `#f5f4ee`, near-white report surfaces, ink `#151916`, accessible emerald `#0b6b4b` for actions and links. Severity uses text labels plus muted red, amber and grey chips, never color alone.
- Bricolage Grotesque for display, Instrument Sans for body and Geist Mono for revisions, rule IDs and commands. All fonts are self-hosted WOFF2 files in `public/fonts/`; no remote font requests.
- No glows, gradient text, tilt or decorative 3D diagrams. Hierarchy comes from scale, spacing and rules. Motion is limited to eased color and shape transitions (520–620ms) and native smooth scrolling; reduced motion removes it.

## Layout and interaction

- Desktop pairs the headline with the sample report. Mobile stacks them in reading order. The tester is vertical: heading, explanation, a CTA that scrolls to the input panel, the three inputs, then the report below.
- The header is a full-width deep-evergreen bar (`#102a21`) with a white wordmark, pale links and a bright emerald CTA. After scrolling it becomes an inset dark glass pill (`rgba(16, 42, 33, 0.84)`, 24px blur, 18px radius) over a paper band, with a 620ms eased shape change. On phones the section links collapse so the bar stays one row.
- Header focus rings are light on the dark surface; the CTA keeps dark ink on bright emerald. Both states remain readable at 360px.
- A three-step review map below the checks explains input, static check and report. It is built from type and rules, not decorative art, and it repeats the boundary: no code run, no tool calls.
- Repository results show a coverage summary, severity counts and a list of skills. The first skill with a match opens; the rest are collapsed disclosures. Endpoint results keep the plain-language scan report.
- The sample changes on request, never on a timer. Respect reduced motion, keep focus visible, and support 360 px without horizontal scrolling.
- Use native buttons, links, labeled inputs and disclosures. Render fetched or uploaded data as text only; never HTML.
- Verify the snapshot handoff, counts versus rule types, coverage cap, all three inputs, file privacy and report layout on desktop and phone.
