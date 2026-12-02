The Stage 7 review of `docs/designs/2026-12-01-member-records.md` is done: the spec should not be approved as written. There are 3 blockers, 8 majors and 3 nits. Both reviewers ran, `egm:egm-design` and the security lens. I edited and wrote no files.

The reviewers found no HTTP server, session service, read replica, CDN or invoice store in the invkit repo, so they could not check those claims against code. The synthesizer's own summary said 11 majors, but the findings it listed contain 8. I report the listed counts.

**Blockers**
1. **Any logged-in member can read every other member's data.** Authentication says "any valid portal session can call the endpoints", and nothing ties the session to `{memberId}`. Account numbers are printed on invoices and order and invoice IDs are sequential, so they are easy to guess. Fix: take the member from the session and check that each order and invoice belongs to them. Return 404 on a mismatch, and add a test for member A asking for member B's records.
2. **The shared CDN cache is keyed only by URL.** Private responses can be served to anyone for 10 minutes, and revoked sessions keep access for that time. Fix: `Cache-Control: private, no-store`, or cache inside the API after the authorization check. 1,800 members is probably a small enough load that the cache isn't needed.
3. **There is no Alternatives Considered section.** The feature-spec standard requires one. The draft has no rejected options at all, which matches my own check.

**Majors**
4. **The unpaginated full-history list is a load and denial-of-service risk.** The largest member has about 9,000 orders. Fix: cursor pagination, summaries without lines, and a rate limit.
5. **Too much personal data is returned.** Every record includes the buyer's name, phone number and delivery address, with no stated need.
6. **Logging breaks the house rule.** Logging raw paths records raw account and order IDs, which conflicts with `docs/ARCHITECTURE.md:252` (pseudonymous customer IDs). The logs also omit the caller, so scraping can't be traced.
7. **The Risks section is incomplete and the risk level is understated.** Only replica lag is listed. Cross-member exposure, session-service or replica outage and PDF failures are missing. The reviewers say Risk: medium should be high, or be justified.
8. **Rollout has no success target, pilot exit criteria, rollback trigger or security gate.**
9. **The identifier claims contradict the repo.** The spec says sequential integers, but `data/orders.json` uses `ORD-00001` and `cust-0234`. The session service, replica, CDN and orders database don't exist in this project and need naming.
10. **The source of invoice PDFs is undefined.** It doesn't say whether they are stored or generated, or how an invoice maps to a member.
11. **The cache contradicts the freshness promise.** The portal says orders appear within a minute, but a 10-minute cache plus replica lag means data can be about 11 minutes old.

**Nits**
12. "Order total" and which order statuses and fields are visible are undefined.
13. The seven-year invoice question has no owner.
14. The `/records` path is inconsistent, since it returns orders. Rename it to `/orders`.

The reviewers' own report didn't separate the two seats' findings. Most findings were raised by both, and finding 12 onward by `egm:egm-design` alone. I skipped the structural reviewer, Stage 8 and the cold challenger, because the route rules drop them at medium risk.

Next step is your call. The route's resolve step would settle these findings, after which the draft would be revised and re-reviewed. Nothing gets built until you approve a spec.