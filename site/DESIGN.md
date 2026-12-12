# MCPcop design system

The product is a review tool. The hero shows the results of a dated repository inspection: pinned revision, rule matches, and the number of files reviewed versus eligible. The link prefills that exact revision in the inspection desk.

## Materials and type

- Near-black canvas, graphite panels, white text and emerald `#10b981` actions. Color accompanies a text label.
- Tight sans-serif display typography contrasts with monospaced revisions, rule IDs and terminal commands. No remote fonts.
- The hero's layered inspection diagram sits above the actual findings. The report and command cards use a React Bits–adapted spotlight and restrained pointer tilt; all content remains available without motion.

## Layout and interaction

- Desktop pairs the headline with the sample report. Mobile stacks them in reading order. The tester has one source selector, one active input and results below.
- The sample changes on request, never on a timer. Disable interactive motion on touch and with reduced motion.
- Use native buttons, links, labeled inputs and disclosures. Keep focus visible. Render fetched or pasted data as text only.
- Verify the snapshot handoff, all three inputs, file privacy and report layout on desktop and phone.
