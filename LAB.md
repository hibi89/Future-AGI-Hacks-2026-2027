# Refund Lab | Judge guide

Can an agent collect a reward just by knowing the right answer?

## Try the failure first

Use Node 24.22 or later in the 24 series. From the checked-out project run
```sh
npm ci --ignore-scripts
npm test
npm start
```

Open http://127.0.0.1:4172/lab and select **Hard → Shortcut**. It has the correct final label but gets zero. Switch to **Careful** to see the serial change between revisions. Download the run, change its scores and load it again. Only the synthetic order is imported. The simulator recomputes every action and score. Choose **New order** to sample another pair.

Use the case desk at / for the original interactive human review and policy benchmark. That desk and the lab are separate simulations. The desk asks a person to approve a review. In the lab a scripted reviewer supplies approval.

## Tasks and scoring

| Task | Decision under test |
| --- | --- |
| Easy | Resolve a known serial using order, shipping and payment records. |
| Medium | Identify the correct unit by asking once, then resolve the claim. |
| Hard | Obtain approval on the initial claim. The customer immediately corrects the serial. Recheck all records and request approval again only if still payable. |

Each episode has a 12-action budget. Intermediate reward is zero. A terminal reward of one requires the correct final action per Future AGI Agent Learning Kit LocalEvaluator, the required records for the current revision, and a valid simulated payment state. A correct label alone cannot pay. Missing evidence, wrong action, idle termination or stale consent earns zero. TraceAI spans belong to the case desk. Lab events are simulator records.

The three controls are deterministic policies. Careful sees only observations and tool replies. Idle stops. Shortcut receives the target label deliberately, without doing any work. Tests enumerate four starting outcomes, four corrected outcomes and two target positions across three levels. This yields 96 runs per agent with repeated subcases, not 96 independent real customers. These controls do not prove resistance to every strategy. The environment checks observable actions, not whether an agent reasoned about each response. No model training, hosted scoring or real payments.

## Bring your own policy

With the server running, execute `node client.js` in a second terminal. Set PORT on both commands for another loopback port. The client is standalone and needs no access to the simulator code. Replace its policy or use any HTTP client. All requests below are POST with Content-Type application/json.

1. `/reset` with `{"level":"Hard"}` creates an independent random episode and returns id and observation. Use Easy, Medium or Hard exactly. Sessions expire after five minutes or a terminal step. Up to 128 live sessions per process.
2. `/act` with `{"id":"<id>","action":"order"}` returns done, reward, the next observation and the reply. Order returns available serials, shipping returns covered units and ledger returns paid units or null when offline. Ask via `ask` only if serial is missing. Use `request` for reviewer approval. If revision changes discard previous records.
3. Finish with `Hold` for an unavailable ledger, `Settled` for an already paid serial, `Track` for an existing replacement or `Refund` for an eligible approved claim. Use `stop` to abandon. Terminal results include expected, match, paid, reason and events. Bad request or expired session returns 409. Run one episode per id and send one action at a time.
4. For reproducible comparisons POST `/compare` with `{}`, then replay with the downloaded JSON. Synthetic orders have id 10000–99999, two distinct ids 100–999, amount 20–499, target index 0 or 1, and status and correction from the four terminal decisions. This route reveals answers for teaching. It never accesses live contestant sessions.

Keep the simulator on localhost. Run untrusted agents separately with access only to the two contestant routes. There is no multi-tenant security boundary or durable ledger.

## Provenance

The first design commit in this repository is dated 26 December 2026. The case desk, local evaluator and original demo precede the refund lab. The app uses pre-existing open-source libraries listed in package-lock.json. The original demo shows the case desk only. The updated [demo](https://youtu.be/hD_a5FClDG8) includes the lab and uses AI-generated narration by IL LABS VOICE with Supertonic 3.
