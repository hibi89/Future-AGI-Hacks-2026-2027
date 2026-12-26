# ONE QUESTION · Final design v1.0

[Future AGI Hacks](https://spaces.geekroom.co.in/hackathons/future-agi-hacks) · [한국어](DESIGN.ko.md)

> Which single question changes what a support agent may safely do?

## Design inputs

Count Once evidence reconciliation, Second Count correction handling, Order Gate versioned consent and QE counterexamples. These are design references. The public deliverable must run independently of private services and unpublished code.

## New capability and processing sequence

Read order, shipment and payment records before asking the customer. Enumerate plausible item states and permitted actions. Discard questions whose answers leave every action unchanged. Rank the rest by expected reduction in decision loss minus user effort. Use worst-case loss when probabilities lack support.

## Decision rules and failure handling

Ask at most one question per turn, then recompute. Invalidate stale consent after a correction. A customer answer cannot replace missing ledger evidence. Route consequential actions for approval.

## Interactive proof

Two units were delivered. Unit 17 already has a replacement in transit. Switch the affected serial to 42 to open a separate refund review. Correct it back to 17, then disconnect the ledger.

## Evaluation plan

Compare scripted intake, tool lookup alone and adaptive questioning on the same fixtures. Measure wrong compensation, avoidable holds, questions and tool cost. Include irrelevant wording changes and single-fact reversals.

Freeze inputs and versions before comparing. Preserve the changed condition, expected decision, observed result, supporting evidence and unresolved cases for each run. Keep unseen counterexamples separate. Investigate every new critical failure before release.

## Delivery checklist

Real business problems track. Capture real Future AGI traces and evaluations separately from simulated transactions. Prepare reproducible setup, public source and a 2–3 minute demo.

## Scope

This design baseline contains no implementation, live credentials, third-party datasets or benchmark results. Verify current event rules and asset permissions before release.
