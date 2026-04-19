---
name: order-payment-mvp
description: Implement or update order and payment flows for the wood-shop MVP using hybrid payments.
---

# Skill: Order and Payment MVP

Use this skill for checkout, order processing, payment confirmation, and revenue reporting.

## Business Model Constraints

- Payment methods:
  - COD
  - Manual bank transfer (QR-guided)
- Avoid adding complex online gateways unless explicitly requested.

## Canonical Statuses

- Payment status enum: `PENDING | PAID | CANCELLED`
- Order status progression:
  - `NEW`
  - `AWAITING_PAYMENT`
  - `PAID`
  - `PROCESSING`
  - `SHIPPING`
  - `DELIVERED`

## Workflow

1. Define or confirm enums/constants for order and payment statuses.
2. Build/create order API with clear initial statuses.
3. Build manual transfer flow with order code and QR metadata.
4. Build admin action to confirm payment manually.
5. Enforce legal transitions between statuses.
6. Compute dashboard revenue only from paid orders.

## Data and Reporting Rules

- Keep order totals immutable once paid unless explicit refund flow is introduced.
- Mark canceled orders with reason fields when available.
- Exclude non-paid orders from revenue charts by default.

## Done Criteria

- Status transitions are explicit and validated.
- Admin can reliably confirm payment.
- Revenue metrics are reproducible from DB state.
