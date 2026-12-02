# Stage 7 critic review: `docs/designs/2026-12-01-member-records.md`

I ran the stage 7 panel as two fresh reviewers: `egm:egm-design` (opus) and `egm:egm-style` (sonnet). I dropped the structural reviewer, as the route rules say. I merged the findings below. I edited no files and wrote no report file.

**Verdict: the draft does not pass.** It has 4 blockers, 6 majors and a few nits. It is also not ready for your approval.

## My own checks (replacing the structural reviewer)
- **Risks section:** it exists, but it lists only replica lag. See M1.
- **Rejected options:** there is no alternatives section, so there is nothing to check for who rejected what. See B4.

## Blockers
1. **B1: any member can read any other member's data.** Line 36 says "Any valid portal session can call the endpoints." Nothing checks that the session's member matches `{memberId}`. Account numbers are printed on invoices and the IDs are sequential. Records include delivery address and buyer phone (line 40). Both reviewers flagged this, and it contradicts the Goal ("their own records").
   - **Fix:** take the member from the session, or return 404 when it doesn't match `{memberId}`. Write that into the spec.
2. **B2: child IDs are not checked against the member.** A request for `/members/<mine>/invoices/<someone else's>.pdf` could still return the other member's invoice. Every lookup must filter on the owning member and return 404 on a mismatch.
3. **B3: the CDN cache bypasses authentication.** Line 46 caches "keyed by URL". Cached personal data and PDFs would be served without a token check for up to 10 minutes. The style reviewer raised the same point.
   - **Fix:** use `private, no-store`, or a per-member cache inside the API.
4. **B4: no alternatives are considered.** The feature-spec standard makes this an automatic fail. Options to weigh include a member-scoped view in the admin system, emailing invoices, and PDFs in object storage behind signed URLs.

## Majors
- **M1: Risks is too thin.** It lacks the security issues above, behaviour when the replica or session service is down, PII exposure, scraping, and large responses. Each needs a mitigation.
- **M2: the list endpoint is unbounded.** Line 42 returns all orders with lines in one response, and the largest member has about 9,000. State a response size, pagination or a limit.
- **M3: the caching rationale has no numbers.** There is no request rate or replica load figure. About 1,800 accounts may not need a cache at all.
- **M4: the cache contradicts the accepted lag risk.** Replica lag (up to 1 minute) plus the cache (10 minutes) means a new order can be missing for about 11 minutes. The portal text "orders can take a minute to appear" is wrong. "Accepted" also doesn't say who accepted it.
- **M5: logging and data minimisation.**
  - Logs (line 50) record no caller identity, so cross-member access could not be traced.
  - Nothing explains why buyer phone numbers are needed.
  - There is no rate limiting or anomaly alerting.
- **M6: PDF source is unspecified.** The spec doesn't say whether invoices are generated or stored, where, or what happens when one is missing.
- **Style Major:** the problem figures (6 minutes, 40 calls) have no source and the Goal has no measurable target.

## Nits
- **"Risk: medium" label:** it has no criteria, and it looks too low given B1 to B3.
- **Rollout:** there are no exit or rollback criteria for the pilot.
- **Open question on seven-year invoices:** it names no owner or deadline. It also affects query scope.
- **Sequential IDs (line 32):** the relevance of this sentence is unstated.
- **List vs detail endpoints:** the spec doesn't say whether they return the same shape.
- **Wording:** "very new order" is vague. Use "an order placed within the lag window".

## Next step
The stage 9 readiness review is pointless until the blockers are settled. I'd run the resolve step next, which sorts these findings into fix, contest, escalate or decline and applies the edits you approve. B1 to B3 are design decisions that need your input. Tell me if you want me to go ahead with that. I won't edit anything until you say so.