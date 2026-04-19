---
name: nextjs-feature-slice
description: Implement one full feature slice in this repo's Next.js App Router architecture.
---

# Skill: Next.js Feature Slice

Use this skill when implementing an end-to-end feature (UI + API + validation + DB/service wiring).

## Inputs

- Feature name and scope.
- Target area: `shop`, `admin`, or shared.
- Whether Prisma schema changes are required.

## Required Conventions

- TypeScript only.
- Place routes under `src/app` using App Router patterns.
- Keep reusable UI in `src/components`.
- Keep business logic in `src/services`.
- Validate inputs with Zod.
- Use `@/*` imports.

## Workflow

1. Define feature boundaries and data contract.
2. Add or update Zod schemas and shared types.
3. Implement service-layer logic (DB access isolated from UI).
4. Implement route handlers in `src/app/api` if server operations are needed.
5. Build UI screens/components using shadcn/ui and existing shared patterns.
6. Add form handling with react-hook-form + zod resolver when forms exist.
7. Confirm status constants/enums are reused from `src/constants`.
8. Verify lint/type health and summarize changed files.

## Done Criteria

- No direct DB calls inside presentation components.
- Request payloads are validated.
- Error states and empty states are handled.
- Types are explicit for service and API boundaries.
