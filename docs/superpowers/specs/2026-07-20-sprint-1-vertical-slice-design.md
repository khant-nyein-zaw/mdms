# Sprint 1 — Minimal Happy Path (Design)

**Date:** 2026-07-20  
**Status:** Approved  
**Tracker:** GitHub Issues + Milestone [Sprint 1](https://github.com/khant-nyein-zaw/mdms/milestone/1)

## Goal

An admin can create one order, assign a rider, advance its status through the lifecycle (via API), and a customer can look it up by Tracking ID — end to end on real Postgres.

## In scope

- Nest microservice plumbing: HTTP `api-gateway` + TCP domain workers
- Manual order create (FR-1.1) → `MANIFESTED`
- Tracking ID generation (barcode graphics deferred)
- Assign rider (FR-2.2 dropdown/API)
- Status transitions + `status_logs`
- Public track by Tracking ID (FR-3.4)
- Thin admin + public PWAs
- Minimal JWT auth (ADMIN/RIDER); no MFA

## Out of scope

Excel/CSV batch, barcode camera scan, SMS/push, signature/photo POD, maps, MFA, encryption-at-rest polish, Redis/NATS/Kafka (TCP only for Sprint 1).

## Architecture (Sprint 1)

- **Edge:** `api-gateway` — HTTP for PWAs; JWT auth; `ClientsModule` → TCP
- **Workers:** `ingestion-service`, `delivery-tracking-service`, `public-tracking-service`, `notification-service` — `Transport.TCP`
- **Shared:** `@mdms/shared` message patterns/DTOs; `@mdms/db` used by workers that own data
- Auth stays on the gateway; workers trust gateway for Sprint 1 (no per-service JWT re-verify required yet)

## Backlog (ordered)

| Issue                                                    | Title                                                                                 |
| -------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| [#1](https://github.com/khant-nyein-zaw/mdms/issues/1)   | Domain — order status transition rules                                                |
| [#2](https://github.com/khant-nyein-zaw/mdms/issues/2)   | Auth — JWT login + ADMIN/RIDER roles                                                  |
| [#12](https://github.com/khant-nyein-zaw/mdms/issues/12) | **Microservice plumbing (HTTP gateway + TCP workers)** — priority before API features |
| [#3](https://github.com/khant-nyein-zaw/mdms/issues/3)   | API — create order → MANIFESTED (via ingestion TCP)                                   |
| [#4](https://github.com/khant-nyein-zaw/mdms/issues/4)   | API — riders + assign order                                                           |
| [#5](https://github.com/khant-nyein-zaw/mdms/issues/5)   | API — advance order status                                                            |
| [#6](https://github.com/khant-nyein-zaw/mdms/issues/6)   | API — public track by Tracking ID                                                     |
| [#7](https://github.com/khant-nyein-zaw/mdms/issues/7)   | Admin PWA — create + assign                                                           |
| [#8](https://github.com/khant-nyein-zaw/mdms/issues/8)   | Public PWA — track lookup                                                             |
| [#9](https://github.com/khant-nyein-zaw/mdms/issues/9)   | Demo script + seed data                                                               |

## Start here

**Next backend priority after finishing S1-2:** [#12](https://github.com/khant-nyein-zaw/mdms/issues/12) microservice plumbing, then S1-3.
