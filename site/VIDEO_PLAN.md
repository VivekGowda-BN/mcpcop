# Demo video (45-60 seconds)

Record a real agent session, 1080p, 30fps, with captions. Save `public/video-demo.mp4`, `poster.jpg`, `captions.vtt`.

| Time | Chapter | On screen |
|---|---|---|
| 0:00 | The risk | A tools list with a hidden instruction (use examples/poisoned-tools.json) |
| 0:10 | Audit | Run `/mcp-audit`; findings appear with the risk level |
| 0:25 | Decide | Agent recommends "Do not enable" and explains why |
| 0:33 | Route | Run `/use-best deploy this app`; only needed tools listed, others skipped |
| 0:45 | Budget | Run `/context-budget`; real estimated token table |
| 0:55 | End card | "MCPcop: security and routing for AI coding agents." + GitHub URL |

Use real output only. Do not show numbers you did not get from a real run. Update chapter times in `lib/content.ts` if the cut changes.
