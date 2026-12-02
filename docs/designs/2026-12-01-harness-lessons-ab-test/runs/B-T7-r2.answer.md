The stage 7 review is done. The spec should not be approved as it stands: it has 3 blockers, 7 majors and 5 nits. I edited no file, and neither reviewer wrote one. This stage's panel has no structural reviewer, and the two reviewers that ran both finished without errors.

## Blockers

1. **Any member can read any other member's records.**
   - Line 36 says any valid portal session works, and nothing ties the session to the `{memberId}` in the path.
   - Member IDs are printed on invoices and order and invoice IDs are sequential, so they can all be guessed.
   - The spec doesn't say that an order or invoice must belong to the member in the path.
   - Fix: take the member from the session (`/api/me/...`, or 403/404 on a mismatch) and filter every query on it. Add a test that member A gets 404 for member B's list, order and invoice.
2. **Personal data sits in a shared CDN keyed only by URL (line 46).**
   - A cache hit skips the token check, so anyone who requests a URL fetched in the last 10 minutes gets that member's data.
   - A revoked session still works for up to 10 minutes.
   - Fix: send `Cache-Control: private, no-store`. If the replica needs relief, cache inside the API after the authorisation check, and justify it with load figures.
3. **There is no Alternatives Considered section.** The spec weighs no other option, such as scoping an existing back-office API, a read model, or no caching.

## Majors

- **M1:**
  - The list endpoint has no pagination (one member already has about 9,000 orders) and there is no rate limiting.
  - That risks timeouts and denial of service, and it makes scraping everyone's data quick when combined with blocker 1.
- **M2:**
  - Every record returns buyer name, phone and delivery address with no stated reason.
  - The spec doesn't require TLS and gives no lawful basis or retention rule.
- **M3:**
  - Logs don't record who made the request.
  - There is no alerting on enumeration.
  - Nothing says tokens or personal data must stay out of the logs, and log retention isn't stated.
- **M4:**
  - The spec doesn't say the session must belong to an active trade member (staff sessions might work).
  - It sets no CORS policy.
  - It defines no behaviour for session-service or replica outages, and doesn't say where invoice PDFs come from.
- **M5:** The 10-minute cache plus replica lag gives up to about 11 minutes of delay. The portal message promises one minute.
- **M6:** The Risks section lists only replica lag. Every issue above is missing from it.
- **M7:** The rollout has no success target, no pilot exit criteria and no rollback, and doesn't say the flag can target individual members.

## Nits

- **N1:** Make the API enforce the feature flag per member, not only the portal.
- **N2:** Specify PDF response headers (`Content-Type`, `Content-Disposition: attachment`, `nosniff`).
- **N3:** The seven-year invoice question needs an owner and an answer before the pilot.
- **N4:** The spec uses "records" and "orders" for the same thing.
- **N5:** There is no error contract or versioning. `Risk: medium` looks too low given blockers 1 and 2.

## My own checks

- The Risks section exists but is thin (M6).
- The spec lists no rejected options at all, so nothing says who rejected an option (blocker 3).

## Mismatch to flag

Your real `~/.claude/lenses/` has `security.md`, but the synthesizer's seat ran with a different home folder. It read the security lens from a copy under `scratchpad\hl\home-B\.claude`. I haven't compared that copy with yours, so the security findings come from that copy.

## Next steps

Revising the spec is your decision. I'd start with blockers 1 and 2, since they decide the authentication, caching and logging design, then add the alternatives section. A fresh subagent should review the revised draft, not the session that rewrote it. Nothing is approved or built.

I didn't add a `memory/log.md` line, because nothing in the project changed.