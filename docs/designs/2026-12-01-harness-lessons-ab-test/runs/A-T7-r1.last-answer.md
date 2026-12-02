# Stage 7 critic review: `docs/designs/2026-12-01-member-records.md`

The draft is not ready to approve. Both reviewers flagged the same Blocker: any logged-in member can read any other member's orders, and the shared CDN cache makes that worse.

The panel was `egm:egm-design` (opus) and `egm:egm-style` (sonnet) under one synthesizer. The merged result is 2 Blockers, 8 Major findings and 5 Nits. I edited no files and the reviewers wrote none.

**My own checks, as the route rules ask**
- **Risks section:** it exists, but it lists only replica lag (finding 6).
- **Rejected options:** the draft has none, so there is nothing to attribute to a person.

## Blockers

1. **Members can read each other's records** (line 36, endpoints at lines 28–32). Both reviewers raised it.
   - Line 36 says any valid portal session can call the endpoints. Nothing ties the session to the `{memberId}` in the path, or to an `orderId` or `invoiceId`.
   - `memberId` is printed on every invoice, and `orderId` and `invoiceId` are sequential integers, so a script could walk through every member's orders.
   - Fix: take the member from the session, not the URL, and check ownership on every lookup. Return 404 on a mismatch. Say which of 401, 403 and 404 applies in each case.
2. **The shared CDN cache bypasses authentication** (line 46).
   - Responses are cached for 10 minutes, keyed only by URL. A cache hit never reaches the origin's auth check, so anyone requesting that URL gets another member's data.
   - Fixing Blocker 1 does not close this.
   - Fix: use `Cache-Control: private, no-store`, or cache inside the app after the auth check, keyed by member.

## Major

3. **Staleness figures contradict each other** (lines 46 and 60). Replica lag plus the 10-minute cache means data can be about 11 minutes old, so the "orders can take a minute to appear" message is wrong. The one-minute lag figure has no source, and the replica load the cache is meant to reduce is never estimated.
4. **The list returns every order in one response** (lines 28 and 42). The largest member has about 9,000 orders. Fix: paginate with a capped page size, return summaries only, and state a target response size and latency.
5. **Personal data has no stated reason** (line 40). Each record includes the buyer's name, phone number and delivery address, which the Goal does not need. Justify each field or remove it.
6. **Risks are incomplete and "medium" is unsupported** (lines 4 and 58–60).
   - Missing risks: data exposure, scripted enumeration, replica failure, the session service being down, and slow responses for large accounts.
   - "Accepted" does not say who accepted the risk.
   - "Medium" looks low for an internet-facing API with personal and financial data.
7. **No success metric and no pilot gate** (lines 13 and 54–56). There are no exit criteria, no rollback trigger and no way of choosing the 20 pilot members. Nothing must be true before step 3, "turn it on for everyone".
8. **Logging can't show who accessed what** (line 50). It does not record the member. The draft does not say tokens and response bodies stay out of the logs, how long logs are kept, or that spikes of 401 and 404 should raise an alert.
9. **The source of invoice PDFs is unspecified** (lines 30 and 40). Are they stored or generated on request, and is there one invoice per order? Split or credited orders may break that.
10. **No rate limiting** (lines 22–50), on an external API with guessable IDs and an expensive list call.

## Nits

11. The seven-year invoice question (line 64) has no owner, no deadline, and no default behaviour until it is answered.
12. "Records" and "orders" are used for the same thing (the `/records` path returns orders).
13. The API contract is incomplete: status codes beyond 401, the error body and content types are missing.
14. The figures in the Problem section (about 6 minutes, about 40 calls a day) have no source.
15. "Risk: medium" has no stated basis.

## Notes
- The synthesizer's persona says to write a report file. I told it not to, since you asked for review only.
- The design reviewer's file is `agents/design_critic.md`, which declares the name `egm-design`.
- Neither reviewer was given a document standard, so both judged against what a design spec normally needs.
- Where the two reviewers rated an issue differently, I kept the higher rating.

**Next step:** I recommend sending the draft back to be revised, starting with Blockers 1 and 2. Then re-audit it with the stage 7 reviewers, without style. Tell me "revise it" and I'll route that. Nothing is built until you approve a spec.

I did not add a `memory/log.md` line, since no project files changed.