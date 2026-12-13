# Results deck

`docs/MCPcop-how-results-are-produced.pptx` explains how `/bestskillmcp`,
`/scanskillmcp` and `/contextskillmcp` produce results, and how to read the
pinned snapshots on the website. `docs/MCPcop-how-results-are-produced.pdf`
is the rendered copy.

## Rebuild

Requires Python 3 with `python-pptx` and Pillow:

```powershell
python -m pip install python-pptx Pillow
python docs/deck/build_deck.py
```

The generator writes the PPTX to `docs/`. PowerPoint is only needed to export
the QA preview or PDF:

```powershell
$ppt = New-Object -ComObject PowerPoint.Application
$ppt.Visible = -1
$pres = $ppt.Presentations.Open((Join-Path $PWD "docs\MCPcop-how-results-are-produced.pptx"), $true, $false, $false)
$pres.Export((Join-Path $PWD "docs\deck\preview"), "PNG", 1600, 900)
$pres.SaveAs((Join-Path $PWD "docs\MCPcop-how-results-are-produced.pdf"), 32)
$pres.Close()
$ppt.Quit()
```

## Assets

`assets/card-3.png`, `mobile-top.png`, `tester-form.png` and
`result-skill.png` are real 2x browser captures of the production build. They
are used only for display; the deck is generated, not hand-edited. Do not
substitute simulated output, invented counts or testimonials.

The screenshots were captured on 12 December 2026. Snapshot counts and
revisions come from `site/lib/snapshots.ts`; rule counts and scores come from
`skills/mcp-audit/rules/risk-rules.json` and `examples/expected.json`.

## Content rules

- Say "No issues found by these checks", never "safe" or "unhackable".
- Keep the 8-file cap, the 12-entry versus 4-rule-type distinction, and the
  bounded-read limits visible.
- Do not add a claim that a third-party server was run; MCPcop never calls
  `tools/call` and never executes repository code.
