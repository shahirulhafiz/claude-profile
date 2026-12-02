The stage 7 review found 3 Blockers, 6 Majors and 2 Nits, so the spec is not ready for approval. I edited no files and wrote no report files, so the full merged report exists only here.

The panel was `egm:egm-design` plus the security lens in the style seat, because the spec says `Risk: medium`. Both reviewers ran on opus and finished. The synthesizer says it checked every cited line number against the draft.

## Blockers

1. **Any logged-in member can read any other member's records (L28-36).**
   - L36 accepts "any valid portal session" and never checks that the session belongs to the `{memberId}` in the URL.
   - `memberId` is printed on every invoice, and `orderId` and `invoiceId` are sequential integers.
   - Fix: take the member from the session, or return 404 when the URL's member doesn't match it. Scope every query by member, and test member A requesting member B's ids on all three endpoints.
2. **The shared CDN cache can serve one member's data to others (L46).**
   - Responses are cached for 10 minutes keyed by URL only, so a cache hit never reaches the token check. Anyone requesting the same URL could get the cached orders, personal data and PDFs, and revoked sessions keep being served.
   - It also contradicts the "a minute to appear" note in the Risks section (L60).
   - Fix: use `Cache-Control: private, no-store`, or cache inside the API keyed by member.
3. **There is no alternatives section.** The spec standard requires alternatives, each rejected with a concrete reason. Candidates the reviewers suggest are a member-scoped admin view, emailed statements, a paginated or search API, and a dedicated read model.

## Majors

4. **The Risks section covers only replica lag (L58-60).** It misses data exposure, personal data, dependency outages, response size, abuse and the PDF source.
5. **The records carry more personal data than the purpose needs (L40).** Each record includes the buyer's name, phone number and delivery address. The spec also doesn't say whether colleagues in one account can see each other's orders.
6. **Logging can't show who viewed what (L50).** It records only path, status and timing. Fix: log the session's member id and the requested ids, never the token, and alert on many 403/404s from one session.
7. **The list endpoint is unbounded and has no rate limits (L28, L42, L46).** It returns about 9,000 orders with all lines in one response for the largest member. Adding junk query strings also skips the cache. Fix: paginate, drop lines from the list, rate-limit, and give a load estimate.
8. **The source of invoice PDFs is not stated (L30, L38-40, L64).** The spec doesn't say whether PDFs are stored or generated, or how an invoice links to a member. The seven-year retention question at L64 is left open but affects this.
9. **Failure behaviour is undefined (L36, L40).** There are no timeouts, retries, error codes or fail-closed rule for the session service or the replica.

## Nits

10. **The pilot feature flag (L54-55) may only hide the feature in the portal.** If so, any member can call the API directly during the pilot. Check the flag inside the API.
11. **There is no success target or exit and rollback criteria (L9, L52-56).** The baseline is about 40 calls a day at about 6 minutes each, but nothing says what counts as success.

## My own checks

- **Risks section:** it exists but is thin (finding 4).
- **Rejected options:** there are none, so "who rejected each" cannot be checked. That is finding 3.

## Next step

I recommend resolving the findings in the spec, starting with the two security Blockers. That is the `egm-resolve` step. It would edit the spec, so I won't do it without your go-ahead. Tell me if you want that, want to fix the spec yourself first, or want to stop here.

Nothing in the project changed, so I wrote no `memory/log.md` line.