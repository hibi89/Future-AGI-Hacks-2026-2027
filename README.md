# ONE QUESTION
Future AGI Hacks 2026–27 · Real business problems · IL LABS

[Watch the Refund Lab demo (2m 06s)](https://youtu.be/hD_a5FClDG8) · English captions and AI-generated narration

**Refund Lab · Best RL environment candidate** — [Run the three challenges and bring your own agent](LAB.md). After starting the app, visit [Refund lab](http://127.0.0.1:4172/lab). Try Hard → Shortcut first. Even a correct answer earns zero if the records were never checked.

## Original case desk

A broken speaker costs $89. Before offering a refund, can we tell which one already has a replacement on the way?

[Watch the original case desk demo (2m 28s)](https://youtu.be/r8jmOqUeifs) · [Case trace](docs/trace.png) · [Policy comparison](docs/evaluation.png)

## Run locally
Use Node 24.22 and npm. Run `npm ci --ignore-scripts`, `npm test`, then `npm start`. Open http://127.0.0.1:4172. No cloud credentials. Use `node evaluate.js > results.json` to save every case. No customer data or real transfers.

1. Open Trace to inspect the three reads. Return to Case 804 and choose speaker 42. Approve the review.
2. Correct the serial to 17. The old approval is revoked. Disconnect the ledger. Change back to 42 and check that the hold survives.
3. Restore the ledger, approve again, simulate the refund and repeat 42. Inspect the decision and open Evaluation.

## How the agent works
A deterministic planning agent considers each possible affected unit. It reads three synthetic tools and groups possible outcomes by channel, order and serial. Refund reviews for different serials remain distinct. An unresolved action costs four illustrative units, a question costs one. We subtract the worst residual uncertainty and question cost from current uncertainty. Only a positive gain earns a turn. These weights express a policy assumption. The browser remembers the command sequence and the server replays it from scratch. Each new correction or change in ledger availability revokes consent.

## What it refuses
No generative model fabricates evidence. Only a known serial can identify a claim. If the ledger is unavailable, a confident customer cannot substitute for it. A replacement routes to tracking. A pending refund requires explicit approval on the current revision and an already paid item cannot be paid twice in the same replay. The two roles share this simulator. Production would require separate identities, durable transactions and reconciliation across sessions.

## Reproducible evidence
The Future AGI Agent Learning Kit LocalEvaluator scores exact disposition against fixture labels. A deliberately wrong answer must score zero. TraceAI FITracerProvider exports actual tool spans to memory. Trace shows the latest turn, including a fresh ID on replay. No hosted dashboard or cloud scoring is claimed.

| Policy | Exact / 72 | Questions | Tool reads | Extra holds | Wrong review |
|---|---:|---:|---:|---:|---:|
| Script | 72 | 180 | 216 | 0 | 0 |
| Tools only | 58 | 0 | 216 | 14 | 0 |
| Adaptive | 72 | 14 | 258 | 0 | 0 |

The grid crosses three states per unit, ledger availability, affected serial and initial disclosure. Script asks for channel and order, plus serial if missing. Tools abstains on ambiguity. Adaptive rechecks all three records after an answer. All answers are truthful. This exhausts a small synthetic space and measures neither human time nor population accuracy. A script that always asks only for missing serials would ask 36 questions. No policy made an incorrect review in this grid.

[Design history](DESIGN.md) · [Event](https://spaces.geekroom.co.in/hackathons/future-agi-hacks)

## Evidence from the local app

Case 804 ends with one simulated refund for speaker 42. The trace shows the three record reads and the correction history.

![TraceAI local spans and the decision history for case 804](docs/trace.png)

Across 72 synthetic cases, the adaptive policy asks 166 fewer questions than the fixed script and makes 42 more reads. The app displays the local evaluation below.

![LocalEvaluator results comparing question counts for all three policies](docs/evaluation.png)
