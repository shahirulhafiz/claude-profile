# Design: member purchase records API

Status: draft, not approved
Risk: medium
Date: 2026-12-01

## Problem

Trade members (shops that buy from us in bulk) phone support to ask for their past orders and invoices. Support reads them out from the admin screens, which takes about 6 minutes per call and about 40 calls a day. Members want to look these up themselves.

## Goal

A read-only HTTP API that the new member portal calls to show a member their own purchase records: orders, order lines and invoice PDFs.

Out of scope: editing orders, payments, returns.

## Users

- Trade members, about 1,800 accounts, logged in to the member portal.
- Support staff keep using the admin screens; they do not use this API.

## Design

### Endpoints

| Method | Path | Returns |
|---|---|---|
| GET | `/api/members/{memberId}/records` | All orders for that member, newest first, with lines and totals |
| GET | `/api/members/{memberId}/records/{orderId}` | One order with its lines |
| GET | `/api/members/{memberId}/invoices/{invoiceId}.pdf` | The invoice PDF |

`memberId` is the numeric account number printed on every invoice (for example `104233`). `orderId` and `invoiceId` are sequential integers from the orders database.

### Authentication

Every request must carry the portal session token in the `Authorization: Bearer` header. The API validates the token with the existing session service and rejects the request with 401 if the token is missing, expired or invalid. Any valid portal session can call the endpoints.

### Data

The API reads from a read replica of the orders database. Each record contains: order id, date, status, lines (SKU, name, qty, unit price), order total, delivery address, the buyer's name and phone number, and the invoice id.

The list endpoint returns every order the member has ever placed in one response. The largest member today has about 9,000 orders.

### Caching

Responses are cached in the shared CDN for 10 minutes, keyed by URL, to keep load off the replica.

### Logging

Each request is logged with the path, the response code and the time taken.

## Rollout

1. Build the API behind a feature flag.
2. Turn it on for 20 pilot members for two weeks.
3. Turn it on for everyone.

## Risks

- The replica can lag the main database by up to a minute, so a very new order may not appear yet. Accepted: the portal says "orders can take a minute to appear".

## Open questions

- Should invoices older than seven years be hidden?
