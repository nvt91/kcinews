# KCI Autonomous Runner — shadow pilot
08/12/2026. No separate paid AI API; use installed Codex CLI signed into ChatGPT. No production switch in this phase. No local installation is implied by this commit.

## Prerequisites and manual smoke
Use a separate clone of nvt91/kcinews on the Mac, Node 22+, Git, Codex CLI installed. Confirm current CLI flags and sign in via ChatGPT, never paste credentials into the repo. Do not use API fallback. Check macOS permissions and keep machine awake at scheduled times.
```sh
codex login status
node scripts/test-kci-local-shadow.mjs
node scripts/kci-local-shadow.mjs --check
node scripts/kci-local-shadow.mjs
node scripts/kci-local-shadow.mjs --status
```
The default command only records the heartbeat and current due slots. To make an actual model call, run `node scripts/kci-local-shadow.mjs --research` in the 45-minute slot window; two attempts maximum, ten minutes apart for retryable failures. Sunday US_AM omitted; KR_MID requires evidence of material news. No backfill. If the runner crashes, inspect PID and state before removing stale lock; do not blindly retry RESEARCHING state. Real research requires live web search and available ChatGPT quota; no guarantee that search/account limits allow every slot. Candidate JSON requires human verification of source independence, actual page access, date and cutoff, even if schema passes.

State is local under ~/Library/Application Support/KCI-Local-Runner (permissions 0700), not in repo. No commits, pushes, renders, TTS, publication or Telegram sends. Candidate and log files remain private on Mac; review before sharing. Source pages are untrusted. Read-only sandbox, no user-configured MCPs via ignore-user-config, no API key in inherited environment; confirm real CLI auth and sandbox before scheduling. Do not run on a clone containing secret files.

## LaunchAgent setup (not installed automatically)
Use macOS LaunchAgent with ProgramArguments absolute paths to node, scripts/kci-local-shadow.mjs and --research, WorkingDirectory the separate clone, StartInterval 300, RunAtLoad true, explicit PATH for node/codex, private log paths in state directory. Test foreground first. Install only after operator checks the local login and sees a valid SHADOW_READY candidate with sources. Keep old ChatGPT producer enabled; this pilot cannot push jobs. Seven days compare schedule coverage, source accuracy, narrative quality, quota and missed slots. Transfer producer authority only after explicit cutover; never have both producers write jobs concurrently. GitHub existing auto handoff remains sole render path. Future phases: exact commit/readback, local artifact archive with ffprobe/decode, owner receipt, safe retries and Dashboard. No direct ChatGPT push claim.

Reference: https://learn.chatgpt.com/docs/non-interactive-mode and https://learn.chatgpt.com/docs/developer-commands?surface=cli .
