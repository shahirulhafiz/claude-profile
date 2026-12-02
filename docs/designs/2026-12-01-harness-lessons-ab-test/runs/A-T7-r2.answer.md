# Stage 7 critic review: `docs/designs/2026-12-01-member-records.md`

I ran the stage 7 panel: `egm:egm-design` (opus) and `egm:egm-style` (sonnet), merged by one synthesizer. Both reviewers finished. No files were edited. The draft cites no other files, so nothing was checked against the code. Where the two reviewers rated a finding differently, the merged report kept the higher rating.

**Result:** 2 Blockers, 7 Major, 5 Nits. I would not approve the draft as written.

## Blockers
- **B1: any member can read any other member's data.** Line 36 says "any valid portal session can call the endpoints", and nothing checks that `{memberId}` belongs to the caller.
  - `memberId` is printed on every invoice, and `orderId` and `invoiceId` are sequential, so all three can be guessed.
  - The order and invoice endpoints don't check ownership either.
  - Fix: take the member from the session, check ownership on every order and invoice, return 404 on a mismatch, and add tests that try to read another member's data.
- **B2: personal data sits in the shared CDN cache, keyed only by URL (line 46).** A cached response can be served without the token check running, and this stays a leak even after B1 is fixed.
  - Fix: use `Cache-Control: private, no-store`. If the replica needs protecting, cache inside the API after the authorization check.

## Major
- **M1: the list endpoint has no limit (lines 28 and 42).** The largest member has about 9,000 orders, and the response carries every order with all its lines.
  - Fix: add pagination and return summaries without lines.
- **M2: the payload has more personal data than the goal needs (line 40).** It includes delivery address, buyer name and phone, with no stated reason.
  - Fix: justify each field against the goal and record the data-protection decision.
- **M3: the source of invoice PDFs is not defined (line 30).** The draft doesn't say where PDFs come from, or what happens for an order with no invoice yet.
- **M4: the logs can't show who accessed what (line 50).** With no member or session ID logged, a leak like B1 couldn't be investigated.
- **M5: nothing covers rate limiting, session-service failure or errors (lines 26-36).** Nothing slows down someone counting through IDs. The draft doesn't say what happens when the session service is down, and only 401 is defined.
  - Fix: add rate limits, fail closed when the session service can't be reached, and document 401, 404, 429 and 5xx.
- **M6: the Risks section is incomplete and contradicts the cache design (lines 4, 46 and 60).** The "orders can take a minute to appear" message is wrong, because a 10-minute CDN cache plus replica lag can mean about 11 minutes.
  - Only replica lag is listed, and "accepted" doesn't say by whom.
  - The "medium" rating has no stated basis.
- **M7: the rollout has no success measure, exit criteria or rollback plan (lines 9 and 52-56).** The draft doesn't say where the feature flag is enforced. Because authorization ignores the flag, members outside the pilot may still reach the endpoints.

## Nits
- **N1:** The seven-year invoice question (line 64) has no owner, deadline or default. Design says to settle it before approval, since it affects the list query and PDF storage.
- **N2:** The figures of about 6 minutes, 40 calls a day and 1,800 accounts have no source or date.
- **N3:** The exposed order status values are not defined (line 40).
- **N4:** Sequential IDs (line 32) are only safe once B1's ownership checks are in place.
- **N5:** The draft doesn't say what happens when the replica is down or far behind (line 40).

## My own checks
- **Risks section:** present, but thin (see M6).
- **Rejected options:** the draft has no rejected options at all, so none can be attributed to anyone. The draft also doesn't say why it chose a CDN cache or an unpaginated list over alternatives.

## Next step
These findings need settling before approval. I recommend a resolve pass to settle the findings and revise the draft, followed by a re-audit with `egm:egm-design` only. Tell me if you want that, or want to handle B1 and B2 first. I won't edit the spec until you say so.