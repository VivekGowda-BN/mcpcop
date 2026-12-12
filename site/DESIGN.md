# MCPcop design system

The product is a review tool, so the interface reads like a printed inspection report: warm paper, near-black ink, hairline rules, and one restrained emerald. The hero shows real results from a dated repository inspection: pinned revision, rule matches, and files reviewed versus eligible. The link prefills that exact revision in the tester.

## Materials and type

- Warm off-white canvas `#f5f4ee`, near-white report surfaces, ink `#151916`, accessible emerald `#0b6b4b` for actions and links. Severity uses text labels plus muted red, amber and grey chips, never color alone.
- Bricolage Grotesque for display, Instrument Sans for body and Geist Mono for revisions, rule IDs and commands. All fonts are self-hosted WOFF2 files in `public/fonts/`; no remote font requests.
- No glows, gradient text, tilt or decorative 3D diagrams. Hierarchy comes from scale, spacing and rules. Motion is limited to short color transitions and native smooth scrolling.

## Layout and interaction

- Desktop pairs the headline with the sample report. Mobile stacks them in reading order. The tester is vertical: heading, explanation, a CTA that scrolls to the input panel, the three inputs, then the report below.
- Repository results show a coverage summary, severity counts and a list of skills. The first skill with a match opens; the rest are collapsed disclosures. Endpoint results keep the plain-language scan report.
- The sample changes on request, never on a timer. Respect reduced motion, keep focus visible, and support 360 px without horizontal scrolling.
- Use native buttons, links, labeled inputs and disclosures. Render fetched or uploaded data as text only; never HTML.
- Verify the snapshot handoff, all three inputs, file privacy and report layout on desktop and phone.
