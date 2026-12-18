# goAlong — Codex development execution playbook

Source: PRODUCT_SPEC.md, sections 1–33. This plan preserves the specified Expo/NestJS/PostgreSQL/PostGIS modular monolith and original P0–P8 roadmap. PFINAL is an added release gate. Task boundaries, order and acceptance gates are planning decisions, not claims about existing code.

## How to execute

1. Save this file as `docs/CODEX_EXECUTION_PLAN.md` (or at repository root until docs exists). Keep PRODUCT_SPEC.md accessible. Start a Codex session at repository root.
2. Copy only the prompt for the next task. Use a fresh session for each task or small related group; the ledger is the durable context. Never paste the entire roadmap as an instruction to implement everything.
3. Review the diff, actual command output and acceptance criteria. Manually exercise UI changes. Commit a reviewed checkpoint (suggested message: `feat(Px-Ty): task title`). Do not auto-commit or push without permission.
4. Mark PASS only when evidence supports it. BLOCKED means a dependency is unavailable; continue only with independent work and return to the blocked gate before release. Do not treat mock/provider fixtures as live verification.
5. Run tasks sequentially by default. Parallelize only after confirming non-overlapping files, migrations and contracts; never run competing migrations against the same database.

## Persistent agent contract

Every task prompt below is standalone. Skills are discovered from `.agents/skills` rather than guessed: the repository itself was not supplied, so actual skill names and contents are unknown. Codex must read applicable SKILL.md files and their required references before acting, record which it used, and report absent skills. PRODUCT_SPEC.md and AGENTS.md remain authoritative; report conflicts rather than silently changing scope.

Use `docs/IMPLEMENTATION_STATUS.md` as the ledger with task ID, status (TODO / IN_PROGRESS / PASS / BLOCKED / FAIL), dependencies, changed files, commands/results, manual checks, blockers and next task. P0-T0 may create the initial ledger only after inventory. Maintain `docs/DECISIONS.md` for choices and trade-offs. Never record secrets.

External gates: Google Cloud billing and restricted keys, compliant route geometry storage, email delivery, media storage, Expo push credentials, Android/iOS devices and deployment approval. No billable provisioning or destructive database operations without approval. Optional Google sign-in, phone OTP, browser push, instant booking and dark mode are not mandatory release blockers unless explicitly enabled; payments remain external. Confirm actual provider terms and capabilities before implementing storage or claiming verification.

## Phase index

- **P0 — Repository and environment inspection:** 3 tasks
- **P1 — Foundation:** 6 tasks
- **P2 — Authentication and profiles:** 7 tasks
- **P3 — Ride publishing and discovery:** 11 tasks
- **P4 — Booking engine:** 7 tasks
- **P5 — Real-time communication:** 6 tasks
- **P6 — Live ride tracking:** 5 tasks
- **P7 — Community and trust:** 9 tasks
- **P8 — Production readiness:** 8 tasks
- **PFINAL — Final delivery:** 3 tasks

## Task-by-task execution

# P0 — Repository and environment inspection

Spec sections: 30,31,25. Complete the phase gate before dependent work.

## P0-T0 — Inventory repository

**Prerequisite:** None.

**Objective:** Inspect tracked/untracked files, existing apps, git status, AGENTS.md and every relevant .agents/skills/**/SKILL.md; inventory skill names, triggers and dependencies; do not change application code.

**Codex prompt (copy this block):**

```text
Read PRODUCT_SPEC.md (especially sections 30,31,25), root/nested AGENTS.md, the task ledger and relevant existing code. Discover `.agents/skills/**/SKILL.md`, read applicable skills and required references, and report their exact paths; do not invent skills. Check prerequisite status and git diff; preserve existing work. Plan briefly, then execute ONLY P0-T0. Inspect tracked/untracked files, existing apps, git status, AGENTS.md and every relevant .agents/skills/**/SKILL.md; inventory skill names, triggers and dependencies; do not change application code. Follow strict TypeScript, explicit migrations, secure DTOs and real integrations where relevant. Never expose secrets, reset existing data, provision paid services, suppress errors or fabricate results. Use isolated test data; if credentials/devices are missing, implement independent work and label unverified behavior. Run relevant lint/typecheck/build/tests and record actual commands and results (or why not runnable). Update implementation status and relevant docs/decisions. Stop after this task; report changed files, evidence, blockers, manual checks and next task. Do not commit or push unless authorized.
```

**Expected outcome / acceptance criteria:** Repository inventory and skill-to-task mapping; existing work identified. Verify the relevant changed behavior with positive and negative cases; record actual evidence and any unverified platform/provider checks in the ledger.

**Checkpoint:** Review the diff and test evidence before marking P0-T0 PASS.

## P0-T1 — Inspect Docker and database

**Prerequisite:** P0-T0.

**Objective:** Inspect containers, networks, ports, PostgreSQL version, databases and PostGIS availability using read-only commands; redact credentials; propose safe reuse or new isolated environment.

**Codex prompt (copy this block):**

```text
Read PRODUCT_SPEC.md (especially sections 30,31,25), root/nested AGENTS.md, the task ledger and relevant existing code. Discover `.agents/skills/**/SKILL.md`, read applicable skills and required references, and report their exact paths; do not invent skills. Check prerequisite status and git diff; preserve existing work. Plan briefly, then execute ONLY P0-T1. Inspect containers, networks, ports, PostgreSQL version, databases and PostGIS availability using read-only commands; redact credentials; propose safe reuse or new isolated environment. Follow strict TypeScript, explicit migrations, secure DTOs and real integrations where relevant. Never expose secrets, reset existing data, provision paid services, suppress errors or fabricate results. Use isolated test data; if credentials/devices are missing, implement independent work and label unverified behavior. Run relevant lint/typecheck/build/tests and record actual commands and results (or why not runnable). Update implementation status and relevant docs/decisions. Stop after this task; report changed files, evidence, blockers, manual checks and next task. Do not commit or push unless authorized.
```

**Expected outcome / acceptance criteria:** Environment report with verified connectivity or explicit blocker; no volumes modified. Verify the relevant changed behavior with positive and negative cases; record actual evidence and any unverified platform/provider checks in the ledger.

**Checkpoint:** Review the diff and test evidence before marking P0-T1 PASS.

## P0-T2 — Architecture and execution baseline

**Prerequisite:** P0-T1.

**Objective:** Reconcile spec with existing code; document module boundaries, ER draft, API and socket contracts, platform strategy, provider dependencies and unresolved decisions; create AGENTS.md and implementation status without overwriting useful conventions.

**Codex prompt (copy this block):**

```text
Read PRODUCT_SPEC.md (especially sections 30,31,25), root/nested AGENTS.md, the task ledger and relevant existing code. Discover `.agents/skills/**/SKILL.md`, read applicable skills and required references, and report their exact paths; do not invent skills. Check prerequisite status and git diff; preserve existing work. Plan briefly, then execute ONLY P0-T2. Reconcile spec with existing code; document module boundaries, ER draft, API and socket contracts, platform strategy, provider dependencies and unresolved decisions; create AGENTS.md and implementation status without overwriting useful conventions. Follow strict TypeScript, explicit migrations, secure DTOs and real integrations where relevant. Never expose secrets, reset existing data, provision paid services, suppress errors or fabricate results. Use isolated test data; if credentials/devices are missing, implement independent work and label unverified behavior. Run relevant lint/typecheck/build/tests and record actual commands and results (or why not runnable). Update implementation status and relevant docs/decisions. Stop after this task; report changed files, evidence, blockers, manual checks and next task. Do not commit or push unless authorized.
```

**Expected outcome / acceptance criteria:** Architecture, decisions, dependency map and task ledger reviewed. Verify the relevant changed behavior with positive and negative cases; record actual evidence and any unverified platform/provider checks in the ledger.

**Checkpoint:** Review the diff and test evidence before marking P0-T2 PASS.

### P0 phase gate

Review every task in this phase, run applicable cumulative checks, confirm migration safety and integration contracts, and record outstanding blockers. Do not start dependent tasks with failed prerequisites.

# P1 — Foundation

Spec sections: 3,4,21,22,24,25,28,29. Complete the phase gate before dependent work.

## P1-T0 — Database infrastructure

**Prerequisite:** P0-T2.

**Objective:** Configure Compose or safe reuse of existing PostgreSQL; enable PostGIS through controlled setup; add persistent volume, health checks, host/container connection examples and backup instructions.

**Codex prompt (copy this block):**

```text
Read PRODUCT_SPEC.md (especially sections 3,4,21,22,24,25,28,29), root/nested AGENTS.md, the task ledger and relevant existing code. Discover `.agents/skills/**/SKILL.md`, read applicable skills and required references, and report their exact paths; do not invent skills. Check prerequisite status and git diff; preserve existing work. Plan briefly, then execute ONLY P1-T0. Configure Compose or safe reuse of existing PostgreSQL; enable PostGIS through controlled setup; add persistent volume, health checks, host/container connection examples and backup instructions. Follow strict TypeScript, explicit migrations, secure DTOs and real integrations where relevant. Never expose secrets, reset existing data, provision paid services, suppress errors or fabricate results. Use isolated test data; if credentials/devices are missing, implement independent work and label unverified behavior. Run relevant lint/typecheck/build/tests and record actual commands and results (or why not runnable). Update implementation status and relevant docs/decisions. Stop after this task; report changed files, evidence, blockers, manual checks and next task. Do not commit or push unless authorized.
```

**Expected outcome / acceptance criteria:** PostGIS connectivity and safe restart verified. Verify the relevant changed behavior with positive and negative cases; record actual evidence and any unverified platform/provider checks in the ledger.

**Checkpoint:** Review the diff and test evidence before marking P1-T0 PASS.

## P1-T1 — Backend scaffold

**Prerequisite:** P1-T0.

**Objective:** Initialize or extend NestJS strict TypeScript modular monolith; ConfigModule validation, TypeORM datasource, /api/v1, Swagger, structured errors/logs, Helmet, restricted CORS, throttling and health/readiness.

**Codex prompt (copy this block):**

```text
Read PRODUCT_SPEC.md (especially sections 3,4,21,22,24,25,28,29), root/nested AGENTS.md, the task ledger and relevant existing code. Discover `.agents/skills/**/SKILL.md`, read applicable skills and required references, and report their exact paths; do not invent skills. Check prerequisite status and git diff; preserve existing work. Plan briefly, then execute ONLY P1-T1. Initialize or extend NestJS strict TypeScript modular monolith; ConfigModule validation, TypeORM datasource, /api/v1, Swagger, structured errors/logs, Helmet, restricted CORS, throttling and health/readiness. Follow strict TypeScript, explicit migrations, secure DTOs and real integrations where relevant. Never expose secrets, reset existing data, provision paid services, suppress errors or fabricate results. Use isolated test data; if credentials/devices are missing, implement independent work and label unverified behavior. Run relevant lint/typecheck/build/tests and record actual commands and results (or why not runnable). Update implementation status and relevant docs/decisions. Stop after this task; report changed files, evidence, blockers, manual checks and next task. Do not commit or push unless authorized.
```

**Expected outcome / acceptance criteria:** Backend boots; health and readiness tests pass. Verify the relevant changed behavior with positive and negative cases; record actual evidence and any unverified platform/provider checks in the ledger.

**Checkpoint:** Review the diff and test evidence before marking P1-T1 PASS.

## P1-T2 — Migration foundation

**Prerequisite:** P1-T1.

**Objective:** Create authoritative migrations in database/migrations; logical schemas, UUID strategy, timestamps, constraints and migration runner; disable synchronize; establish ER diagram and isolated test DB.

**Codex prompt (copy this block):**

```text
Read PRODUCT_SPEC.md (especially sections 3,4,21,22,24,25,28,29), root/nested AGENTS.md, the task ledger and relevant existing code. Discover `.agents/skills/**/SKILL.md`, read applicable skills and required references, and report their exact paths; do not invent skills. Check prerequisite status and git diff; preserve existing work. Plan briefly, then execute ONLY P1-T2. Create authoritative migrations in database/migrations; logical schemas, UUID strategy, timestamps, constraints and migration runner; disable synchronize; establish ER diagram and isolated test DB. Follow strict TypeScript, explicit migrations, secure DTOs and real integrations where relevant. Never expose secrets, reset existing data, provision paid services, suppress errors or fabricate results. Use isolated test data; if credentials/devices are missing, implement independent work and label unverified behavior. Run relevant lint/typecheck/build/tests and record actual commands and results (or why not runnable). Update implementation status and relevant docs/decisions. Stop after this task; report changed files, evidence, blockers, manual checks and next task. Do not commit or push unless authorized.
```

**Expected outcome / acceptance criteria:** Fresh isolated DB migrates and migration status is reproducible. Verify the relevant changed behavior with positive and negative cases; record actual evidence and any unverified platform/provider checks in the ledger.

**Checkpoint:** Review the diff and test evidence before marking P1-T2 PASS.

## P1-T3 — Frontend scaffold

**Prerequisite:** P1-T2.

**Objective:** Initialize Expo strict TS, Router, NativeWind, compatible UI library, TanStack Query, Zustand, RHF/Zod and platform storage/API boundaries; configure native dev builds and web.

**Codex prompt (copy this block):**

```text
Read PRODUCT_SPEC.md (especially sections 3,4,21,22,24,25,28,29), root/nested AGENTS.md, the task ledger and relevant existing code. Discover `.agents/skills/**/SKILL.md`, read applicable skills and required references, and report their exact paths; do not invent skills. Check prerequisite status and git diff; preserve existing work. Plan briefly, then execute ONLY P1-T3. Initialize Expo strict TS, Router, NativeWind, compatible UI library, TanStack Query, Zustand, RHF/Zod and platform storage/API boundaries; configure native dev builds and web. Follow strict TypeScript, explicit migrations, secure DTOs and real integrations where relevant. Never expose secrets, reset existing data, provision paid services, suppress errors or fabricate results. Use isolated test data; if credentials/devices are missing, implement independent work and label unverified behavior. Run relevant lint/typecheck/build/tests and record actual commands and results (or why not runnable). Update implementation status and relevant docs/decisions. Stop after this task; report changed files, evidence, blockers, manual checks and next task. Do not commit or push unless authorized.
```

**Expected outcome / acceptance criteria:** Web and available native builds boot; no incompatible imports. Verify the relevant changed behavior with positive and negative cases; record actual evidence and any unverified platform/provider checks in the ledger.

**Checkpoint:** Review the diff and test evidence before marking P1-T3 PASS.

## P1-T4 — Design system and navigation

**Prerequisite:** P1-T3.

**Objective:** Implement palette/tokens, accessible reusable controls, loading/error/empty states, five tabs and adaptive desktop navigation; use design skill if present.

**Codex prompt (copy this block):**

```text
Read PRODUCT_SPEC.md (especially sections 3,4,21,22,24,25,28,29), root/nested AGENTS.md, the task ledger and relevant existing code. Discover `.agents/skills/**/SKILL.md`, read applicable skills and required references, and report their exact paths; do not invent skills. Check prerequisite status and git diff; preserve existing work. Plan briefly, then execute ONLY P1-T4. Implement palette/tokens, accessible reusable controls, loading/error/empty states, five tabs and adaptive desktop navigation; use design skill if present. Follow strict TypeScript, explicit migrations, secure DTOs and real integrations where relevant. Never expose secrets, reset existing data, provision paid services, suppress errors or fabricate results. Use isolated test data; if credentials/devices are missing, implement independent work and label unverified behavior. Run relevant lint/typecheck/build/tests and record actual commands and results (or why not runnable). Update implementation status and relevant docs/decisions. Stop after this task; report changed files, evidence, blockers, manual checks and next task. Do not commit or push unless authorized.
```

**Expected outcome / acceptance criteria:** Component examples and responsive shell; keyboard and touch checks. Verify the relevant changed behavior with positive and negative cases; record actual evidence and any unverified platform/provider checks in the ledger.

**Checkpoint:** Review the diff and test evidence before marking P1-T4 PASS.

## P1-T5 — Quality and automation

**Prerequisite:** P1-T4.

**Objective:** Set up lint, typecheck, Jest/Supertest, frontend test tooling and GitHub Actions; isolate test databases and add setup scripts.

**Codex prompt (copy this block):**

```text
Read PRODUCT_SPEC.md (especially sections 3,4,21,22,24,25,28,29), root/nested AGENTS.md, the task ledger and relevant existing code. Discover `.agents/skills/**/SKILL.md`, read applicable skills and required references, and report their exact paths; do not invent skills. Check prerequisite status and git diff; preserve existing work. Plan briefly, then execute ONLY P1-T5. Set up lint, typecheck, Jest/Supertest, frontend test tooling and GitHub Actions; isolate test databases and add setup scripts. Follow strict TypeScript, explicit migrations, secure DTOs and real integrations where relevant. Never expose secrets, reset existing data, provision paid services, suppress errors or fabricate results. Use isolated test data; if credentials/devices are missing, implement independent work and label unverified behavior. Run relevant lint/typecheck/build/tests and record actual commands and results (or why not runnable). Update implementation status and relevant docs/decisions. Stop after this task; report changed files, evidence, blockers, manual checks and next task. Do not commit or push unless authorized.
```

**Expected outcome / acceptance criteria:** Repeatable checks run with documented commands; CI workflow configured. Verify the relevant changed behavior with positive and negative cases; record actual evidence and any unverified platform/provider checks in the ledger.

**Checkpoint:** Review the diff and test evidence before marking P1-T5 PASS.

### P1 phase gate

Review every task in this phase, run applicable cumulative checks, confirm migration safety and integration contracts, and record outstanding blockers. Do not start dependent tasks with failed prerequisites.

# P2 — Authentication and profiles

Spec sections: 5,16,17,22,24. Complete the phase gate before dependent work.

## P2-T0 — Identity schema and registration

**Prerequisite:** P1-T5.

**Objective:** Migrate auth users, sessions, verification tokens and profiles; implement registration with normalized unique email, password hashing, DTOs and safe responses.

**Codex prompt (copy this block):**

```text
Read PRODUCT_SPEC.md (especially sections 5,16,17,22,24), root/nested AGENTS.md, the task ledger and relevant existing code. Discover `.agents/skills/**/SKILL.md`, read applicable skills and required references, and report their exact paths; do not invent skills. Check prerequisite status and git diff; preserve existing work. Plan briefly, then execute ONLY P2-T0. Migrate auth users, sessions, verification tokens and profiles; implement registration with normalized unique email, password hashing, DTOs and safe responses. Follow strict TypeScript, explicit migrations, secure DTOs and real integrations where relevant. Never expose secrets, reset existing data, provision paid services, suppress errors or fabricate results. Use isolated test data; if credentials/devices are missing, implement independent work and label unverified behavior. Run relevant lint/typecheck/build/tests and record actual commands and results (or why not runnable). Update implementation status and relevant docs/decisions. Stop after this task; report changed files, evidence, blockers, manual checks and next task. Do not commit or push unless authorized.
```

**Expected outcome / acceptance criteria:** Registration and duplicate/invalid input tests pass. Verify the relevant changed behavior with positive and negative cases; record actual evidence and any unverified platform/provider checks in the ledger.

**Checkpoint:** Review the diff and test evidence before marking P2-T0 PASS.

## P2-T1 — Login and session security

**Prerequisite:** P2-T0.

**Objective:** Implement Passport JWT, short-lived access, hashed rotating refresh tokens, reuse detection, expiration, logout and logout-all; native SecureStore contract and web HttpOnly cookie/CSRF/CORS strategy.

**Codex prompt (copy this block):**

```text
Read PRODUCT_SPEC.md (especially sections 5,16,17,22,24), root/nested AGENTS.md, the task ledger and relevant existing code. Discover `.agents/skills/**/SKILL.md`, read applicable skills and required references, and report their exact paths; do not invent skills. Check prerequisite status and git diff; preserve existing work. Plan briefly, then execute ONLY P2-T1. Implement Passport JWT, short-lived access, hashed rotating refresh tokens, reuse detection, expiration, logout and logout-all; native SecureStore contract and web HttpOnly cookie/CSRF/CORS strategy. Follow strict TypeScript, explicit migrations, secure DTOs and real integrations where relevant. Never expose secrets, reset existing data, provision paid services, suppress errors or fabricate results. Use isolated test data; if credentials/devices are missing, implement independent work and label unverified behavior. Run relevant lint/typecheck/build/tests and record actual commands and results (or why not runnable). Update implementation status and relevant docs/decisions. Stop after this task; report changed files, evidence, blockers, manual checks and next task. Do not commit or push unless authorized.
```

**Expected outcome / acceptance criteria:** Rotation, replay, revoked session and unauthorized tests pass. Verify the relevant changed behavior with positive and negative cases; record actual evidence and any unverified platform/provider checks in the ledger.

**Checkpoint:** Review the diff and test evidence before marking P2-T1 PASS.

## P2-T2 — Email verification and recovery

**Prerequisite:** P2-T1.

**Objective:** Implement expiring single-use hashed tokens, resend limits, forgot/reset flows and real mail provider interface; prevent enumeration; revoke sessions on reset.

**Codex prompt (copy this block):**

```text
Read PRODUCT_SPEC.md (especially sections 5,16,17,22,24), root/nested AGENTS.md, the task ledger and relevant existing code. Discover `.agents/skills/**/SKILL.md`, read applicable skills and required references, and report their exact paths; do not invent skills. Check prerequisite status and git diff; preserve existing work. Plan briefly, then execute ONLY P2-T2. Implement expiring single-use hashed tokens, resend limits, forgot/reset flows and real mail provider interface; prevent enumeration; revoke sessions on reset. Follow strict TypeScript, explicit migrations, secure DTOs and real integrations where relevant. Never expose secrets, reset existing data, provision paid services, suppress errors or fabricate results. Use isolated test data; if credentials/devices are missing, implement independent work and label unverified behavior. Run relevant lint/typecheck/build/tests and record actual commands and results (or why not runnable). Update implementation status and relevant docs/decisions. Stop after this task; report changed files, evidence, blockers, manual checks and next task. Do not commit or push unless authorized.
```

**Expected outcome / acceptance criteria:** Token expiry/reuse tests; provider setup documented; real delivery separately verified. Verify the relevant changed behavior with positive and negative cases; record actual evidence and any unverified platform/provider checks in the ledger.

**Checkpoint:** Review the diff and test evidence before marking P2-T2 PASS.

## P2-T3 — Profile APIs and media

**Prerequisite:** P2-T2.

**Objective:** Implement private/public DTOs, profile completion, preferences, emergency contacts, validated photo upload/storage abstraction and privacy boundaries.

**Codex prompt (copy this block):**

```text
Read PRODUCT_SPEC.md (especially sections 5,16,17,22,24), root/nested AGENTS.md, the task ledger and relevant existing code. Discover `.agents/skills/**/SKILL.md`, read applicable skills and required references, and report their exact paths; do not invent skills. Check prerequisite status and git diff; preserve existing work. Plan briefly, then execute ONLY P2-T3. Implement private/public DTOs, profile completion, preferences, emergency contacts, validated photo upload/storage abstraction and privacy boundaries. Follow strict TypeScript, explicit migrations, secure DTOs and real integrations where relevant. Never expose secrets, reset existing data, provision paid services, suppress errors or fabricate results. Use isolated test data; if credentials/devices are missing, implement independent work and label unverified behavior. Run relevant lint/typecheck/build/tests and record actual commands and results (or why not runnable). Update implementation status and relevant docs/decisions. Stop after this task; report changed files, evidence, blockers, manual checks and next task. Do not commit or push unless authorized.
```

**Expected outcome / acceptance criteria:** Owner-only updates and redacted public profile tested. Verify the relevant changed behavior with positive and negative cases; record actual evidence and any unverified platform/provider checks in the ledger.

**Checkpoint:** Review the diff and test evidence before marking P2-T3 PASS.

## P2-T4 — Auth and onboarding UI

**Prerequisite:** P2-T3.

**Objective:** Build welcome, login/signup, verify, recovery and profile completion screens; platform-specific persistence, refresh coordination and protected routes.

**Codex prompt (copy this block):**

```text
Read PRODUCT_SPEC.md (especially sections 5,16,17,22,24), root/nested AGENTS.md, the task ledger and relevant existing code. Discover `.agents/skills/**/SKILL.md`, read applicable skills and required references, and report their exact paths; do not invent skills. Check prerequisite status and git diff; preserve existing work. Plan briefly, then execute ONLY P2-T4. Build welcome, login/signup, verify, recovery and profile completion screens; platform-specific persistence, refresh coordination and protected routes. Follow strict TypeScript, explicit migrations, secure DTOs and real integrations where relevant. Never expose secrets, reset existing data, provision paid services, suppress errors or fabricate results. Use isolated test data; if credentials/devices are missing, implement independent work and label unverified behavior. Run relevant lint/typecheck/build/tests and record actual commands and results (or why not runnable). Update implementation status and relevant docs/decisions. Stop after this task; report changed files, evidence, blockers, manual checks and next task. Do not commit or push unless authorized.
```

**Expected outcome / acceptance criteria:** Integrated auth flows and validation tested on available platforms. Verify the relevant changed behavior with positive and negative cases; record actual evidence and any unverified platform/provider checks in the ledger.

**Checkpoint:** Review the diff and test evidence before marking P2-T4 PASS.

## P2-T5 — Vehicle management

**Prerequisite:** P2-T4.

**Objective:** Migrate vehicles; implement ownership CRUD, default vehicle, capacity, verification status, protected deletion and photo validation; build management screens.

**Codex prompt (copy this block):**

```text
Read PRODUCT_SPEC.md (especially sections 5,16,17,22,24), root/nested AGENTS.md, the task ledger and relevant existing code. Discover `.agents/skills/**/SKILL.md`, read applicable skills and required references, and report their exact paths; do not invent skills. Check prerequisite status and git diff; preserve existing work. Plan briefly, then execute ONLY P2-T5. Migrate vehicles; implement ownership CRUD, default vehicle, capacity, verification status, protected deletion and photo validation; build management screens. Follow strict TypeScript, explicit migrations, secure DTOs and real integrations where relevant. Never expose secrets, reset existing data, provision paid services, suppress errors or fabricate results. Use isolated test data; if credentials/devices are missing, implement independent work and label unverified behavior. Run relevant lint/typecheck/build/tests and record actual commands and results (or why not runnable). Update implementation status and relevant docs/decisions. Stop after this task; report changed files, evidence, blockers, manual checks and next task. Do not commit or push unless authorized.
```

**Expected outcome / acceptance criteria:** Vehicle CRUD and ownership tests; upcoming ride deletion guard rechecked in P3. Verify the relevant changed behavior with positive and negative cases; record actual evidence and any unverified platform/provider checks in the ledger.

**Checkpoint:** Review the diff and test evidence before marking P2-T5 PASS.

## P2-T6 — Profile and sessions UI

**Prerequisite:** P2-T5.

**Objective:** Build public profile and private settings, session list/revoke, notification/privacy preferences and account deletion request flow; coordinate deletion policy with later safety work.

**Codex prompt (copy this block):**

```text
Read PRODUCT_SPEC.md (especially sections 5,16,17,22,24), root/nested AGENTS.md, the task ledger and relevant existing code. Discover `.agents/skills/**/SKILL.md`, read applicable skills and required references, and report their exact paths; do not invent skills. Check prerequisite status and git diff; preserve existing work. Plan briefly, then execute ONLY P2-T6. Build public profile and private settings, session list/revoke, notification/privacy preferences and account deletion request flow; coordinate deletion policy with later safety work. Follow strict TypeScript, explicit migrations, secure DTOs and real integrations where relevant. Never expose secrets, reset existing data, provision paid services, suppress errors or fabricate results. Use isolated test data; if credentials/devices are missing, implement independent work and label unverified behavior. Run relevant lint/typecheck/build/tests and record actual commands and results (or why not runnable). Update implementation status and relevant docs/decisions. Stop after this task; report changed files, evidence, blockers, manual checks and next task. Do not commit or push unless authorized.
```

**Expected outcome / acceptance criteria:** Profile and session screens integrated; deletion policy documented and tested where implemented. Verify the relevant changed behavior with positive and negative cases; record actual evidence and any unverified platform/provider checks in the ledger.

**Checkpoint:** Review the diff and test evidence before marking P2-T6 PASS.

### P2 phase gate

Review every task in this phase, run applicable cumulative checks, confirm migration safety and integration contracts, and record outstanding blockers. Do not start dependent tasks with failed prerequisites.

# P3 — Ride publishing and discovery

Spec sections: 6,7,8,9,10,11,17,19,24. Complete the phase gate before dependent work.

## P3-T0 — Google provider setup

**Prerequisite:** P2-T6.

**Objective:** Create separate restricted key configuration for Android/iOS/web/backend, Places New, Routes, geocoding adapters, quotas and attribution; resolve provider storage terms before persistent route use.

**Codex prompt (copy this block):**

```text
Read PRODUCT_SPEC.md (especially sections 6,7,8,9,10,11,17,19,24), root/nested AGENTS.md, the task ledger and relevant existing code. Discover `.agents/skills/**/SKILL.md`, read applicable skills and required references, and report their exact paths; do not invent skills. Check prerequisite status and git diff; preserve existing work. Plan briefly, then execute ONLY P3-T0. Create separate restricted key configuration for Android/iOS/web/backend, Places New, Routes, geocoding adapters, quotas and attribution; resolve provider storage terms before persistent route use. Follow strict TypeScript, explicit migrations, secure DTOs and real integrations where relevant. Never expose secrets, reset existing data, provision paid services, suppress errors or fabricate results. Use isolated test data; if credentials/devices are missing, implement independent work and label unverified behavior. Run relevant lint/typecheck/build/tests and record actual commands and results (or why not runnable). Update implementation status and relevant docs/decisions. Stop after this task; report changed files, evidence, blockers, manual checks and next task. Do not commit or push unless authorized.
```

**Expected outcome / acceptance criteria:** GOOGLE_MAPS_SETUP and compliant route-data decision; missing credentials explicitly flagged. Verify the relevant changed behavior with positive and negative cases; record actual evidence and any unverified platform/provider checks in the ledger.

**Checkpoint:** Review the diff and test evidence before marking P3-T0 PASS.

## P3-T1 — Cross-platform map component

**Prerequisite:** P3-T0.

**Objective:** Implement MapView.native.tsx and MapView.web.tsx with markers, polylines, bounds, camera and interactions; native Google configuration and web JS API.

**Codex prompt (copy this block):**

```text
Read PRODUCT_SPEC.md (especially sections 6,7,8,9,10,11,17,19,24), root/nested AGENTS.md, the task ledger and relevant existing code. Discover `.agents/skills/**/SKILL.md`, read applicable skills and required references, and report their exact paths; do not invent skills. Check prerequisite status and git diff; preserve existing work. Plan briefly, then execute ONLY P3-T1. Implement MapView.native.tsx and MapView.web.tsx with markers, polylines, bounds, camera and interactions; native Google configuration and web JS API. Follow strict TypeScript, explicit migrations, secure DTOs and real integrations where relevant. Never expose secrets, reset existing data, provision paid services, suppress errors or fabricate results. Use isolated test data; if credentials/devices are missing, implement independent work and label unverified behavior. Run relevant lint/typecheck/build/tests and record actual commands and results (or why not runnable). Update implementation status and relevant docs/decisions. Stop after this task; report changed files, evidence, blockers, manual checks and next task. Do not commit or push unless authorized.
```

**Expected outcome / acceptance criteria:** Shared interface works on available platforms; real provider checks recorded. Verify the relevant changed behavior with positive and negative cases; record actual evidence and any unverified platform/provider checks in the ledger.

**Checkpoint:** Review the diff and test evidence before marking P3-T1 PASS.

## P3-T2 — Location selection

**Prerequisite:** P3-T1.

**Objective:** Implement debounced 300–500ms autocomplete, session tokens, region bias, details, reverse geocode, map pin and current location; denied permission and stale response handling.

**Codex prompt (copy this block):**

```text
Read PRODUCT_SPEC.md (especially sections 6,7,8,9,10,11,17,19,24), root/nested AGENTS.md, the task ledger and relevant existing code. Discover `.agents/skills/**/SKILL.md`, read applicable skills and required references, and report their exact paths; do not invent skills. Check prerequisite status and git diff; preserve existing work. Plan briefly, then execute ONLY P3-T2. Implement debounced 300–500ms autocomplete, session tokens, region bias, details, reverse geocode, map pin and current location; denied permission and stale response handling. Follow strict TypeScript, explicit migrations, secure DTOs and real integrations where relevant. Never expose secrets, reset existing data, provision paid services, suppress errors or fabricate results. Use isolated test data; if credentials/devices are missing, implement independent work and label unverified behavior. Run relevant lint/typecheck/build/tests and record actual commands and results (or why not runnable). Update implementation status and relevant docs/decisions. Stop after this task; report changed files, evidence, blockers, manual checks and next task. Do not commit or push unless authorized.
```

**Expected outcome / acceptance criteria:** LocationInput integrated and tested with labelled fixtures and real provider when configured. Verify the relevant changed behavior with positive and negative cases; record actual evidence and any unverified platform/provider checks in the ledger.

**Checkpoint:** Review the diff and test evidence before marking P3-T2 PASS.

## P3-T3 — Route generation

**Prerequisite:** P3-T2.

**Objective:** Implement route alternatives, ordered waypoints, distance/duration and polyline decoding; handle provider limitations for alternatives with stops; enforce compliant geometry provenance.

Implement the independent durable route source from [D-022 and Google Maps setup](GOOGLE_MAPS_SETUP.md) before P3-T4. Google previews remain transient and ineligible for matching geometry persistence.

**Codex prompt (copy this block):**

```text
Read PRODUCT_SPEC.md (especially sections 6,7,8,9,10,11,17,19,24), root/nested AGENTS.md, the task ledger and relevant existing code. Discover `.agents/skills/**/SKILL.md`, read applicable skills and required references, and report their exact paths; do not invent skills. Check prerequisite status and git diff; preserve existing work. Plan briefly, then execute ONLY P3-T3. Implement route alternatives, ordered waypoints, distance/duration and polyline decoding; handle provider limitations for alternatives with stops; enforce compliant geometry provenance. Follow strict TypeScript, explicit migrations, secure DTOs and real integrations where relevant. Never expose secrets, reset existing data, provision paid services, suppress errors or fabricate results. Use isolated test data; if credentials/devices are missing, implement independent work and label unverified behavior. Run relevant lint/typecheck/build/tests and record actual commands and results (or why not runnable). Update implementation status and relevant docs/decisions. Stop after this task; report changed files, evidence, blockers, manual checks and next task. Do not commit or push unless authorized.
```

**Expected outcome / acceptance criteria:** Route preview and selection contract tested; no prohibited storage. Verify the relevant changed behavior with positive and negative cases; record actual evidence and any unverified platform/provider checks in the ledger.

**Checkpoint:** Review the diff and test evidence before marking P3-T3 PASS.

## P3-T4 — Ride schema and lifecycle

**Prerequisite:** P3-T3.

**Objective:** Migrate rides, routes, ordered stops; geography points, LineString 4326, GiST indexes, contribution minor units, capacity and state rules; draft/publish/edit/cancel APIs and vehicle deletion guard.

**Codex prompt (copy this block):**

```text
Read PRODUCT_SPEC.md (especially sections 6,7,8,9,10,11,17,19,24), root/nested AGENTS.md, the task ledger and relevant existing code. Discover `.agents/skills/**/SKILL.md`, read applicable skills and required references, and report their exact paths; do not invent skills. Check prerequisite status and git diff; preserve existing work. Plan briefly, then execute ONLY P3-T4. Migrate rides, routes, ordered stops; geography points, LineString 4326, GiST indexes, contribution minor units, capacity and state rules; draft/publish/edit/cancel APIs and vehicle deletion guard. Follow strict TypeScript, explicit migrations, secure DTOs and real integrations where relevant. Never expose secrets, reset existing data, provision paid services, suppress errors or fabricate results. Use isolated test data; if credentials/devices are missing, implement independent work and label unverified behavior. Run relevant lint/typecheck/build/tests and record actual commands and results (or why not runnable). Update implementation status and relevant docs/decisions. Stop after this task; report changed files, evidence, blockers, manual checks and next task. Do not commit or push unless authorized.
```

**Expected outcome / acceptance criteria:** Valid publish and invalid capacity/ownership transitions tested. Verify the relevant changed behavior with positive and negative cases; record actual evidence and any unverified platform/provider checks in the ledger.

**Checkpoint:** Review the diff and test evidence before marking P3-T4 PASS.

## P3-T5 — Publish ride UI

**Prerequisite:** P3-T4.

**Objective:** Build vehicle selection, origin/destination/stops, route selection, departure, seats, contribution, preferences and review/publish flow.

**Codex prompt (copy this block):**

```text
Read PRODUCT_SPEC.md (especially sections 6,7,8,9,10,11,17,19,24), root/nested AGENTS.md, the task ledger and relevant existing code. Discover `.agents/skills/**/SKILL.md`, read applicable skills and required references, and report their exact paths; do not invent skills. Check prerequisite status and git diff; preserve existing work. Plan briefly, then execute ONLY P3-T5. Build vehicle selection, origin/destination/stops, route selection, departure, seats, contribution, preferences and review/publish flow. Follow strict TypeScript, explicit migrations, secure DTOs and real integrations where relevant. Never expose secrets, reset existing data, provision paid services, suppress errors or fabricate results. Use isolated test data; if credentials/devices are missing, implement independent work and label unverified behavior. Run relevant lint/typecheck/build/tests and record actual commands and results (or why not runnable). Update implementation status and relevant docs/decisions. Stop after this task; report changed files, evidence, blockers, manual checks and next task. Do not commit or push unless authorized.
```

**Expected outcome / acceptance criteria:** Driver publishes real persisted ride through UI. Verify the relevant changed behavior with positive and negative cases; record actual evidence and any unverified platform/provider checks in the ledger.

**Checkpoint:** Review the diff and test evidence before marking P3-T5 PASS.

## P3-T6 — Spatial candidate matching

**Prerequisite:** P3-T5.

**Objective:** Implement indexed ST_DWithin metre-based candidate search, closest points, route fractions, pickup-before-dropoff, detour estimates and availability/time checks; parameterized SQL.

**Codex prompt (copy this block):**

```text
Read PRODUCT_SPEC.md (especially sections 6,7,8,9,10,11,17,19,24), root/nested AGENTS.md, the task ledger and relevant existing code. Discover `.agents/skills/**/SKILL.md`, read applicable skills and required references, and report their exact paths; do not invent skills. Check prerequisite status and git diff; preserve existing work. Plan briefly, then execute ONLY P3-T6. Implement indexed ST_DWithin metre-based candidate search, closest points, route fractions, pickup-before-dropoff, detour estimates and availability/time checks; parameterized SQL. Follow strict TypeScript, explicit migrations, secure DTOs and real integrations where relevant. Never expose secrets, reset existing data, provision paid services, suppress errors or fabricate results. Use isolated test data; if credentials/devices are missing, implement independent work and label unverified behavior. Run relevant lint/typecheck/build/tests and record actual commands and results (or why not runnable). Update implementation status and relevant docs/decisions. Stop after this task; report changed files, evidence, blockers, manual checks and next task. Do not commit or push unless authorized.
```

**Expected outcome / acceptance criteria:** Gajwel corridor match and reverse-direction rejection on real PostGIS. Verify the relevant changed behavior with positive and negative cases; record actual evidence and any unverified platform/provider checks in the ledger.

**Checkpoint:** Review the diff and test evidence before marking P3-T6 PASS.

## P3-T7 — Spatial edge cases and ranking

**Prerequisite:** P3-T6.

**Objective:** Handle loops/overlaps via ordered segments, route progress and waypoint constraints; rank matches, validate road accessibility where necessary; EXPLAIN representative queries.

**Codex prompt (copy this block):**

```text
Read PRODUCT_SPEC.md (especially sections 6,7,8,9,10,11,17,19,24), root/nested AGENTS.md, the task ledger and relevant existing code. Discover `.agents/skills/**/SKILL.md`, read applicable skills and required references, and report their exact paths; do not invent skills. Check prerequisite status and git diff; preserve existing work. Plan briefly, then execute ONLY P3-T7. Handle loops/overlaps via ordered segments, route progress and waypoint constraints; rank matches, validate road accessibility where necessary; EXPLAIN representative queries. Follow strict TypeScript, explicit migrations, secure DTOs and real integrations where relevant. Never expose secrets, reset existing data, provision paid services, suppress errors or fabricate results. Use isolated test data; if credentials/devices are missing, implement independent work and label unverified behavior. Run relevant lint/typecheck/build/tests and record actual commands and results (or why not runnable). Update implementation status and relevant docs/decisions. Stop after this task; report changed files, evidence, blockers, manual checks and next task. Do not commit or push unless authorized.
```

**Expected outcome / acceptance criteria:** Loop, threshold, coordinate-order and ranking tests; ROUTE_MATCHING docs. Verify the relevant changed behavior with positive and negative cases; record actual evidence and any unverified platform/provider checks in the ledger.

**Checkpoint:** Review the diff and test evidence before marking P3-T7 PASS.

## P3-T8 — Discovery API

**Prerequisite:** P3-T7.

**Objective:** Implement public listing, nearby and search pagination; all specified filters/sorts, exclude expired/full/cancelled/completed rides; instant booking filter only when supported.

**Codex prompt (copy this block):**

```text
Read PRODUCT_SPEC.md (especially sections 6,7,8,9,10,11,17,19,24), root/nested AGENTS.md, the task ledger and relevant existing code. Discover `.agents/skills/**/SKILL.md`, read applicable skills and required references, and report their exact paths; do not invent skills. Check prerequisite status and git diff; preserve existing work. Plan briefly, then execute ONLY P3-T8. Implement public listing, nearby and search pagination; all specified filters/sorts, exclude expired/full/cancelled/completed rides; instant booking filter only when supported. Follow strict TypeScript, explicit migrations, secure DTOs and real integrations where relevant. Never expose secrets, reset existing data, provision paid services, suppress errors or fabricate results. Use isolated test data; if credentials/devices are missing, implement independent work and label unverified behavior. Run relevant lint/typecheck/build/tests and record actual commands and results (or why not runnable). Update implementation status and relevant docs/decisions. Stop after this task; report changed files, evidence, blockers, manual checks and next task. Do not commit or push unless authorized.
```

**Expected outcome / acceptance criteria:** Stable paginated results and filter tests. Verify the relevant changed behavior with positive and negative cases; record actual evidence and any unverified platform/provider checks in the ledger.

**Checkpoint:** Review the diff and test evidence before marking P3-T8 PASS.

## P3-T9 — Explore and search UI

**Prerequisite:** P3-T8.

**Objective:** Build personalized home, location search/swap/date/seats, nearby cards, filters, sorting, map/list desktop layout; upcoming/active cards use real data as available.

**Codex prompt (copy this block):**

```text
Read PRODUCT_SPEC.md (especially sections 6,7,8,9,10,11,17,19,24), root/nested AGENTS.md, the task ledger and relevant existing code. Discover `.agents/skills/**/SKILL.md`, read applicable skills and required references, and report their exact paths; do not invent skills. Check prerequisite status and git diff; preserve existing work. Plan briefly, then execute ONLY P3-T9. Build personalized home, location search/swap/date/seats, nearby cards, filters, sorting, map/list desktop layout; upcoming/active cards use real data as available. Follow strict TypeScript, explicit migrations, secure DTOs and real integrations where relevant. Never expose secrets, reset existing data, provision paid services, suppress errors or fabricate results. Use isolated test data; if credentials/devices are missing, implement independent work and label unverified behavior. Run relevant lint/typecheck/build/tests and record actual commands and results (or why not runnable). Update implementation status and relevant docs/decisions. Stop after this task; report changed files, evidence, blockers, manual checks and next task. Do not commit or push unless authorized.
```

**Expected outcome / acceptance criteria:** Integrated discovery with loading/error/empty states. Verify the relevant changed behavior with positive and negative cases; record actual evidence and any unverified platform/provider checks in the ledger.

**Checkpoint:** Review the diff and test evidence before marking P3-T9 PASS.

## P3-T10 — Ride details UI

**Prerequisite:** P3-T9.

**Objective:** Build map, timeline, driver/vehicle info, preferences, pickup/dropoff, contribution and role/status actions; expose only authorized data.

**Codex prompt (copy this block):**

```text
Read PRODUCT_SPEC.md (especially sections 6,7,8,9,10,11,17,19,24), root/nested AGENTS.md, the task ledger and relevant existing code. Discover `.agents/skills/**/SKILL.md`, read applicable skills and required references, and report their exact paths; do not invent skills. Check prerequisite status and git diff; preserve existing work. Plan briefly, then execute ONLY P3-T10. Build map, timeline, driver/vehicle info, preferences, pickup/dropoff, contribution and role/status actions; expose only authorized data. Follow strict TypeScript, explicit migrations, secure DTOs and real integrations where relevant. Never expose secrets, reset existing data, provision paid services, suppress errors or fabricate results. Use isolated test data; if credentials/devices are missing, implement independent work and label unverified behavior. Run relevant lint/typecheck/build/tests and record actual commands and results (or why not runnable). Update implementation status and relevant docs/decisions. Stop after this task; report changed files, evidence, blockers, manual checks and next task. Do not commit or push unless authorized.
```

**Expected outcome / acceptance criteria:** Details render persisted route; booking action wired in P4; privacy tests. Verify the relevant changed behavior with positive and negative cases; record actual evidence and any unverified platform/provider checks in the ledger.

**Checkpoint:** Review the diff and test evidence before marking P3-T10 PASS.

### P3 phase gate

Review every task in this phase, run applicable cumulative checks, confirm migration safety and integration contracts, and record outstanding blockers. Do not start dependent tasks with failed prerequisites.

# P4 — Booking engine

Spec sections: 6,7,12,15,19,27. Complete the phase gate before dependent work.

## P4-T0 — Booking schema and state machine

**Prerequisite:** P3-T10.

**Objective:** Migrate bookings and history; define allowed transitions for all specified states, duplicate prevention, pickup/dropoff positions, seat count and price snapshot; whole-journey reservation.

**Codex prompt (copy this block):**

```text
Read PRODUCT_SPEC.md (especially sections 6,7,12,15,19,27), root/nested AGENTS.md, the task ledger and relevant existing code. Discover `.agents/skills/**/SKILL.md`, read applicable skills and required references, and report their exact paths; do not invent skills. Check prerequisite status and git diff; preserve existing work. Plan briefly, then execute ONLY P4-T0. Migrate bookings and history; define allowed transitions for all specified states, duplicate prevention, pickup/dropoff positions, seat count and price snapshot; whole-journey reservation. Follow strict TypeScript, explicit migrations, secure DTOs and real integrations where relevant. Never expose secrets, reset existing data, provision paid services, suppress errors or fabricate results. Use isolated test data; if credentials/devices are missing, implement independent work and label unverified behavior. Run relevant lint/typecheck/build/tests and record actual commands and results (or why not runnable). Update implementation status and relevant docs/decisions. Stop after this task; report changed files, evidence, blockers, manual checks and next task. Do not commit or push unless authorized.
```

**Expected outcome / acceptance criteria:** State transition matrix and database constraints tested. Verify the relevant changed behavior with positive and negative cases; record actual evidence and any unverified platform/provider checks in the ledger.

**Checkpoint:** Review the diff and test evidence before marking P4-T0 PASS.

## P4-T1 — Seat request API

**Prerequisite:** P4-T0.

**Objective:** Implement single/multi-seat requests, message, pickup/dropoff validation, idempotency and no self-booking; pending does not reserve seats.

**Codex prompt (copy this block):**

```text
Read PRODUCT_SPEC.md (especially sections 6,7,12,15,19,27), root/nested AGENTS.md, the task ledger and relevant existing code. Discover `.agents/skills/**/SKILL.md`, read applicable skills and required references, and report their exact paths; do not invent skills. Check prerequisite status and git diff; preserve existing work. Plan briefly, then execute ONLY P4-T1. Implement single/multi-seat requests, message, pickup/dropoff validation, idempotency and no self-booking; pending does not reserve seats. Follow strict TypeScript, explicit migrations, secure DTOs and real integrations where relevant. Never expose secrets, reset existing data, provision paid services, suppress errors or fabricate results. Use isolated test data; if credentials/devices are missing, implement independent work and label unverified behavior. Run relevant lint/typecheck/build/tests and record actual commands and results (or why not runnable). Update implementation status and relevant docs/decisions. Stop after this task; report changed files, evidence, blockers, manual checks and next task. Do not commit or push unless authorized.
```

**Expected outcome / acceptance criteria:** Duplicate, invalid route and seat request tests. Verify the relevant changed behavior with positive and negative cases; record actual evidence and any unverified platform/provider checks in the ledger.

**Checkpoint:** Review the diff and test evidence before marking P4-T1 PASS.

## P4-T2 — Transactional approval

**Prerequisite:** P4-T1.

**Objective:** Implement driver accept/reject with transaction and row lock, status/capacity checks, inventory update and post-commit event boundary; no oversell.

**Codex prompt (copy this block):**

```text
Read PRODUCT_SPEC.md (especially sections 6,7,12,15,19,27), root/nested AGENTS.md, the task ledger and relevant existing code. Discover `.agents/skills/**/SKILL.md`, read applicable skills and required references, and report their exact paths; do not invent skills. Check prerequisite status and git diff; preserve existing work. Plan briefly, then execute ONLY P4-T2. Implement driver accept/reject with transaction and row lock, status/capacity checks, inventory update and post-commit event boundary; no oversell. Follow strict TypeScript, explicit migrations, secure DTOs and real integrations where relevant. Never expose secrets, reset existing data, provision paid services, suppress errors or fabricate results. Use isolated test data; if credentials/devices are missing, implement independent work and label unverified behavior. Run relevant lint/typecheck/build/tests and record actual commands and results (or why not runnable). Update implementation status and relevant docs/decisions. Stop after this task; report changed files, evidence, blockers, manual checks and next task. Do not commit or push unless authorized.
```

**Expected outcome / acceptance criteria:** Concurrent final-seat test using independent real DB connections passes. Verify the relevant changed behavior with positive and negative cases; record actual evidence and any unverified platform/provider checks in the ledger.

**Checkpoint:** Review the diff and test evidence before marking P4-T2 PASS.

## P4-T3 — Cancellation and expiration

**Prerequisite:** P4-T2.

**Objective:** Implement passenger/driver cancellation, seat restoration exactly once, edit restrictions, request and ride expiration jobs; idempotent transitions and cancellation reasons.

**Codex prompt (copy this block):**

```text
Read PRODUCT_SPEC.md (especially sections 6,7,12,15,19,27), root/nested AGENTS.md, the task ledger and relevant existing code. Discover `.agents/skills/**/SKILL.md`, read applicable skills and required references, and report their exact paths; do not invent skills. Check prerequisite status and git diff; preserve existing work. Plan briefly, then execute ONLY P4-T3. Implement passenger/driver cancellation, seat restoration exactly once, edit restrictions, request and ride expiration jobs; idempotent transitions and cancellation reasons. Follow strict TypeScript, explicit migrations, secure DTOs and real integrations where relevant. Never expose secrets, reset existing data, provision paid services, suppress errors or fabricate results. Use isolated test data; if credentials/devices are missing, implement independent work and label unverified behavior. Run relevant lint/typecheck/build/tests and record actual commands and results (or why not runnable). Update implementation status and relevant docs/decisions. Stop after this task; report changed files, evidence, blockers, manual checks and next task. Do not commit or push unless authorized.
```

**Expected outcome / acceptance criteria:** Race, retry and expiry tests pass; no negative or inflated inventory. Verify the relevant changed behavior with positive and negative cases; record actual evidence and any unverified platform/provider checks in the ledger.

**Checkpoint:** Review the diff and test evidence before marking P4-T3 PASS.

## P4-T4 — Passenger booking UI

**Prerequisite:** P4-T3.

**Objective:** Implement seat count, pickup/dropoff, total contribution, request submission, pending/confirmed/rejected/cancelled states and cancel actions.

**Codex prompt (copy this block):**

```text
Read PRODUCT_SPEC.md (especially sections 6,7,12,15,19,27), root/nested AGENTS.md, the task ledger and relevant existing code. Discover `.agents/skills/**/SKILL.md`, read applicable skills and required references, and report their exact paths; do not invent skills. Check prerequisite status and git diff; preserve existing work. Plan briefly, then execute ONLY P4-T4. Implement seat count, pickup/dropoff, total contribution, request submission, pending/confirmed/rejected/cancelled states and cancel actions. Follow strict TypeScript, explicit migrations, secure DTOs and real integrations where relevant. Never expose secrets, reset existing data, provision paid services, suppress errors or fabricate results. Use isolated test data; if credentials/devices are missing, implement independent work and label unverified behavior. Run relevant lint/typecheck/build/tests and record actual commands and results (or why not runnable). Update implementation status and relevant docs/decisions. Stop after this task; report changed files, evidence, blockers, manual checks and next task. Do not commit or push unless authorized.
```

**Expected outcome / acceptance criteria:** Passenger can request and see persisted status. Verify the relevant changed behavior with positive and negative cases; record actual evidence and any unverified platform/provider checks in the ledger.

**Checkpoint:** Review the diff and test evidence before marking P4-T4 PASS.

## P4-T5 — Driver request UI

**Prerequisite:** P4-T4.

**Objective:** Implement incoming requests, accept/reject, capacity display and cancellation controls; refresh from authoritative API.

**Codex prompt (copy this block):**

```text
Read PRODUCT_SPEC.md (especially sections 6,7,12,15,19,27), root/nested AGENTS.md, the task ledger and relevant existing code. Discover `.agents/skills/**/SKILL.md`, read applicable skills and required references, and report their exact paths; do not invent skills. Check prerequisite status and git diff; preserve existing work. Plan briefly, then execute ONLY P4-T5. Implement incoming requests, accept/reject, capacity display and cancellation controls; refresh from authoritative API. Follow strict TypeScript, explicit migrations, secure DTOs and real integrations where relevant. Never expose secrets, reset existing data, provision paid services, suppress errors or fabricate results. Use isolated test data; if credentials/devices are missing, implement independent work and label unverified behavior. Run relevant lint/typecheck/build/tests and record actual commands and results (or why not runnable). Update implementation status and relevant docs/decisions. Stop after this task; report changed files, evidence, blockers, manual checks and next task. Do not commit or push unless authorized.
```

**Expected outcome / acceptance criteria:** Two users complete request and approval without sockets yet. Verify the relevant changed behavior with positive and negative cases; record actual evidence and any unverified platform/provider checks in the ledger.

**Checkpoint:** Review the diff and test evidence before marking P4-T5 PASS.

## P4-T6 — My Rides and core gate

**Prerequisite:** P4-T5.

**Objective:** Implement upcoming/live/past/cancelled categories and driver/passenger filters; render available lifecycle actions; complete two-user publish/search/request/accept flow.

**Codex prompt (copy this block):**

```text
Read PRODUCT_SPEC.md (especially sections 6,7,12,15,19,27), root/nested AGENTS.md, the task ledger and relevant existing code. Discover `.agents/skills/**/SKILL.md`, read applicable skills and required references, and report their exact paths; do not invent skills. Check prerequisite status and git diff; preserve existing work. Plan briefly, then execute ONLY P4-T6. Implement upcoming/live/past/cancelled categories and driver/passenger filters; render available lifecycle actions; complete two-user publish/search/request/accept flow. Follow strict TypeScript, explicit migrations, secure DTOs and real integrations where relevant. Never expose secrets, reset existing data, provision paid services, suppress errors or fabricate results. Use isolated test data; if credentials/devices are missing, implement independent work and label unverified behavior. Run relevant lint/typecheck/build/tests and record actual commands and results (or why not runnable). Update implementation status and relevant docs/decisions. Stop after this task; report changed files, evidence, blockers, manual checks and next task. Do not commit or push unless authorized.
```

**Expected outcome / acceptance criteria:** Core booking workflow passes end-to-end; later tracking/review actions explicitly pending. Verify the relevant changed behavior with positive and negative cases; record actual evidence and any unverified platform/provider checks in the ledger.

**Checkpoint:** Review the diff and test evidence before marking P4-T6 PASS.

### P4 phase gate

Review every task in this phase, run applicable cumulative checks, confirm migration safety and integration contracts, and record outstanding blockers. Do not start dependent tasks with failed prerequisites.

# P5 — Real-time communication

Spec sections: 14,18,23,27. Complete the phase gate before dependent work.

## P5-T0 — Socket foundation

**Prerequisite:** P4-T6.

**Objective:** Implement authenticated gateway, user/ride/chat rooms with server membership checks, payload validation, acknowledgements, rate limits, token expiry and cleanup; client reconnect/backoff/refetch.

**Codex prompt (copy this block):**

```text
Read PRODUCT_SPEC.md (especially sections 14,18,23,27), root/nested AGENTS.md, the task ledger and relevant existing code. Discover `.agents/skills/**/SKILL.md`, read applicable skills and required references, and report their exact paths; do not invent skills. Check prerequisite status and git diff; preserve existing work. Plan briefly, then execute ONLY P5-T0. Implement authenticated gateway, user/ride/chat rooms with server membership checks, payload validation, acknowledgements, rate limits, token expiry and cleanup; client reconnect/backoff/refetch. Follow strict TypeScript, explicit migrations, secure DTOs and real integrations where relevant. Never expose secrets, reset existing data, provision paid services, suppress errors or fabricate results. Use isolated test data; if credentials/devices are missing, implement independent work and label unverified behavior. Run relevant lint/typecheck/build/tests and record actual commands and results (or why not runnable). Update implementation status and relevant docs/decisions. Stop after this task; report changed files, evidence, blockers, manual checks and next task. Do not commit or push unless authorized.
```

**Expected outcome / acceptance criteria:** Unauthorized subscriptions rejected; reconnect recovers state. Verify the relevant changed behavior with positive and negative cases; record actual evidence and any unverified platform/provider checks in the ledger.

**Checkpoint:** Review the diff and test evidence before marking P5-T0 PASS.

## P5-T1 — Booking and ride events

**Prerequisite:** P5-T0.

**Objective:** Emit committed booking and ride events to authorized recipients; client query invalidation and resubscription; remove revoked members immediately.

**Codex prompt (copy this block):**

```text
Read PRODUCT_SPEC.md (especially sections 14,18,23,27), root/nested AGENTS.md, the task ledger and relevant existing code. Discover `.agents/skills/**/SKILL.md`, read applicable skills and required references, and report their exact paths; do not invent skills. Check prerequisite status and git diff; preserve existing work. Plan briefly, then execute ONLY P5-T1. Emit committed booking and ride events to authorized recipients; client query invalidation and resubscription; remove revoked members immediately. Follow strict TypeScript, explicit migrations, secure DTOs and real integrations where relevant. Never expose secrets, reset existing data, provision paid services, suppress errors or fabricate results. Use isolated test data; if credentials/devices are missing, implement independent work and label unverified behavior. Run relevant lint/typecheck/build/tests and record actual commands and results (or why not runnable). Update implementation status and relevant docs/decisions. Stop after this task; report changed files, evidence, blockers, manual checks and next task. Do not commit or push unless authorized.
```

**Expected outcome / acceptance criteria:** Two-user real-time approval/cancellation tested. Verify the relevant changed behavior with positive and negative cases; record actual evidence and any unverified platform/provider checks in the ledger.

**Checkpoint:** Review the diff and test evidence before marking P5-T1 PASS.

## P5-T2 — Conversation persistence

**Prerequisite:** P5-T1.

**Objective:** Migrate conversations, members, messages and reads; create group per published ride, reconcile existing rides, grant confirmed participants only; persist before broadcast and deduplicate client message IDs.

**Codex prompt (copy this block):**

```text
Read PRODUCT_SPEC.md (especially sections 14,18,23,27), root/nested AGENTS.md, the task ledger and relevant existing code. Discover `.agents/skills/**/SKILL.md`, read applicable skills and required references, and report their exact paths; do not invent skills. Check prerequisite status and git diff; preserve existing work. Plan briefly, then execute ONLY P5-T2. Migrate conversations, members, messages and reads; create group per published ride, reconcile existing rides, grant confirmed participants only; persist before broadcast and deduplicate client message IDs. Follow strict TypeScript, explicit migrations, secure DTOs and real integrations where relevant. Never expose secrets, reset existing data, provision paid services, suppress errors or fabricate results. Use isolated test data; if credentials/devices are missing, implement independent work and label unverified behavior. Run relevant lint/typecheck/build/tests and record actual commands and results (or why not runnable). Update implementation status and relevant docs/decisions. Stop after this task; report changed files, evidence, blockers, manual checks and next task. Do not commit or push unless authorized.
```

**Expected outcome / acceptance criteria:** History pagination and membership/retry tests pass. Verify the relevant changed behavior with positive and negative cases; record actual evidence and any unverified platform/provider checks in the ledger.

**Checkpoint:** Review the diff and test evidence before marking P5-T2 PASS.

## P5-T3 — Chat UI and interactions

**Prerequisite:** P5-T2.

**Objective:** Implement conversation list, chat bubbles, optimistic send/retry, unread counts, typing, receipts and system messages for ride/booking events.

**Codex prompt (copy this block):**

```text
Read PRODUCT_SPEC.md (especially sections 14,18,23,27), root/nested AGENTS.md, the task ledger and relevant existing code. Discover `.agents/skills/**/SKILL.md`, read applicable skills and required references, and report their exact paths; do not invent skills. Check prerequisite status and git diff; preserve existing work. Plan briefly, then execute ONLY P5-T3. Implement conversation list, chat bubbles, optimistic send/retry, unread counts, typing, receipts and system messages for ride/booking events. Follow strict TypeScript, explicit migrations, secure DTOs and real integrations where relevant. Never expose secrets, reset existing data, provision paid services, suppress errors or fabricate results. Use isolated test data; if credentials/devices are missing, implement independent work and label unverified behavior. Run relevant lint/typecheck/build/tests and record actual commands and results (or why not runnable). Update implementation status and relevant docs/decisions. Stop after this task; report changed files, evidence, blockers, manual checks and next task. Do not commit or push unless authorized.
```

**Expected outcome / acceptance criteria:** Two users exchange messages; cancelled/rejected access denied. Verify the relevant changed behavior with positive and negative cases; record actual evidence and any unverified platform/provider checks in the ledger.

**Checkpoint:** Review the diff and test evidence before marking P5-T3 PASS.

## P5-T4 — Notification centre

**Prerequisite:** P5-T3.

**Objective:** Migrate notifications; persist all specified event types as producers become available; read/unread, mark all, deep links, preferences and realtime UI.

**Codex prompt (copy this block):**

```text
Read PRODUCT_SPEC.md (especially sections 14,18,23,27), root/nested AGENTS.md, the task ledger and relevant existing code. Discover `.agents/skills/**/SKILL.md`, read applicable skills and required references, and report their exact paths; do not invent skills. Check prerequisite status and git diff; preserve existing work. Plan briefly, then execute ONLY P5-T4. Migrate notifications; persist all specified event types as producers become available; read/unread, mark all, deep links, preferences and realtime UI. Follow strict TypeScript, explicit migrations, secure DTOs and real integrations where relevant. Never expose secrets, reset existing data, provision paid services, suppress errors or fabricate results. Use isolated test data; if credentials/devices are missing, implement independent work and label unverified behavior. Run relevant lint/typecheck/build/tests and record actual commands and results (or why not runnable). Update implementation status and relevant docs/decisions. Stop after this task; report changed files, evidence, blockers, manual checks and next task. Do not commit or push unless authorized.
```

**Expected outcome / acceptance criteria:** Notification persistence and authorization tests; no duplicate on retries. Verify the relevant changed behavior with positive and negative cases; record actual evidence and any unverified platform/provider checks in the ledger.

**Checkpoint:** Review the diff and test evidence before marking P5-T4 PASS.

## P5-T5 — Push and scheduled reminders

**Prerequisite:** P5-T4.

**Objective:** Implement Expo push token registration/revocation, delivery handling and idempotent ride reminders; chat push and security alerts; document web limitation.

**Codex prompt (copy this block):**

```text
Read PRODUCT_SPEC.md (especially sections 14,18,23,27), root/nested AGENTS.md, the task ledger and relevant existing code. Discover `.agents/skills/**/SKILL.md`, read applicable skills and required references, and report their exact paths; do not invent skills. Check prerequisite status and git diff; preserve existing work. Plan briefly, then execute ONLY P5-T5. Implement Expo push token registration/revocation, delivery handling and idempotent ride reminders; chat push and security alerts; document web limitation. Follow strict TypeScript, explicit migrations, secure DTOs and real integrations where relevant. Never expose secrets, reset existing data, provision paid services, suppress errors or fabricate results. Use isolated test data; if credentials/devices are missing, implement independent work and label unverified behavior. Run relevant lint/typecheck/build/tests and record actual commands and results (or why not runnable). Update implementation status and relevant docs/decisions. Stop after this task; report changed files, evidence, blockers, manual checks and next task. Do not commit or push unless authorized.
```

**Expected outcome / acceptance criteria:** Real native push verified if device/credentials available; otherwise explicitly blocked. Verify the relevant changed behavior with positive and negative cases; record actual evidence and any unverified platform/provider checks in the ledger.

**Checkpoint:** Review the diff and test evidence before marking P5-T5 PASS.

### P5 phase gate

Review every task in this phase, run applicable cumulative checks, confirm migration safety and integration contracts, and record outstanding blockers. Do not start dependent tasks with failed prerequisites.

# P6 — Live ride tracking

Spec sections: 7,11,13,15,23,27. Complete the phase gate before dependent work.

## P6-T0 — Ride execution lifecycle

**Prerequisite:** P5-T5.

**Objective:** Implement driver-only start/complete, pickup/dropoff, no-show and completion transitions, booking history and events; enforce valid ride state and terminal cleanup.

**Codex prompt (copy this block):**

```text
Read PRODUCT_SPEC.md (especially sections 7,11,13,15,23,27), root/nested AGENTS.md, the task ledger and relevant existing code. Discover `.agents/skills/**/SKILL.md`, read applicable skills and required references, and report their exact paths; do not invent skills. Check prerequisite status and git diff; preserve existing work. Plan briefly, then execute ONLY P6-T0. Implement driver-only start/complete, pickup/dropoff, no-show and completion transitions, booking history and events; enforce valid ride state and terminal cleanup. Follow strict TypeScript, explicit migrations, secure DTOs and real integrations where relevant. Never expose secrets, reset existing data, provision paid services, suppress errors or fabricate results. Use isolated test data; if credentials/devices are missing, implement independent work and label unverified behavior. Run relevant lint/typecheck/build/tests and record actual commands and results (or why not runnable). Update implementation status and relevant docs/decisions. Stop after this task; report changed files, evidence, blockers, manual checks and next task. Do not commit or push unless authorized.
```

**Expected outcome / acceptance criteria:** Lifecycle and unauthorized action tests pass. Verify the relevant changed behavior with positive and negative cases; record actual evidence and any unverified platform/provider checks in the ledger.

**Checkpoint:** Review the diff and test evidence before marking P6-T0 PASS.

## P6-T1 — Tracking persistence and gateway

**Prerequisite:** P6-T0.

**Objective:** Migrate latest location and sampled history; validate coordinates, timestamp, accuracy and driver ownership; rate limit, reject stale data, authorized broadcast and REST snapshot; retention cleanup.

**Codex prompt (copy this block):**

```text
Read PRODUCT_SPEC.md (especially sections 7,11,13,15,23,27), root/nested AGENTS.md, the task ledger and relevant existing code. Discover `.agents/skills/**/SKILL.md`, read applicable skills and required references, and report their exact paths; do not invent skills. Check prerequisite status and git diff; preserve existing work. Plan briefly, then execute ONLY P6-T1. Migrate latest location and sampled history; validate coordinates, timestamp, accuracy and driver ownership; rate limit, reject stale data, authorized broadcast and REST snapshot; retention cleanup. Follow strict TypeScript, explicit migrations, secure DTOs and real integrations where relevant. Never expose secrets, reset existing data, provision paid services, suppress errors or fabricate results. Use isolated test data; if credentials/devices are missing, implement independent work and label unverified behavior. Run relevant lint/typecheck/build/tests and record actual commands and results (or why not runnable). Update implementation status and relevant docs/decisions. Stop after this task; report changed files, evidence, blockers, manual checks and next task. Do not commit or push unless authorized.
```

**Expected outcome / acceptance criteria:** Unauthorized access and stale update tests pass. Verify the relevant changed behavior with positive and negative cases; record actual evidence and any unverified platform/provider checks in the ledger.

**Checkpoint:** Review the diff and test evidence before marking P6-T1 PASS.

## P6-T2 — Driver location collection

**Prerequisite:** P6-T1.

**Objective:** Implement Expo Location permissions, adaptive 5–10s moving updates, stationary throttling, background native task, reconnect and stop on terminal state; foreground web fallback.

**Codex prompt (copy this block):**

```text
Read PRODUCT_SPEC.md (especially sections 7,11,13,15,23,27), root/nested AGENTS.md, the task ledger and relevant existing code. Discover `.agents/skills/**/SKILL.md`, read applicable skills and required references, and report their exact paths; do not invent skills. Check prerequisite status and git diff; preserve existing work. Plan briefly, then execute ONLY P6-T2. Implement Expo Location permissions, adaptive 5–10s moving updates, stationary throttling, background native task, reconnect and stop on terminal state; foreground web fallback. Follow strict TypeScript, explicit migrations, secure DTOs and real integrations where relevant. Never expose secrets, reset existing data, provision paid services, suppress errors or fabricate results. Use isolated test data; if credentials/devices are missing, implement independent work and label unverified behavior. Run relevant lint/typecheck/build/tests and record actual commands and results (or why not runnable). Update implementation status and relevant docs/decisions. Stop after this task; report changed files, evidence, blockers, manual checks and next task. Do not commit or push unless authorized.
```

**Expected outcome / acceptance criteria:** Device permission and lifecycle checks; simulated tests clearly labelled. Verify the relevant changed behavior with positive and negative cases; record actual evidence and any unverified platform/provider checks in the ledger.

**Checkpoint:** Review the diff and test evidence before marking P6-T2 PASS.

## P6-T3 — Passenger live map

**Prerequisite:** P6-T2.

**Objective:** Implement authorized vehicle marker, heading, last update, stale/connection indicators, smooth interpolation and throttled ETA updates.

**Codex prompt (copy this block):**

```text
Read PRODUCT_SPEC.md (especially sections 7,11,13,15,23,27), root/nested AGENTS.md, the task ledger and relevant existing code. Discover `.agents/skills/**/SKILL.md`, read applicable skills and required references, and report their exact paths; do not invent skills. Check prerequisite status and git diff; preserve existing work. Plan briefly, then execute ONLY P6-T3. Implement authorized vehicle marker, heading, last update, stale/connection indicators, smooth interpolation and throttled ETA updates. Follow strict TypeScript, explicit migrations, secure DTOs and real integrations where relevant. Never expose secrets, reset existing data, provision paid services, suppress errors or fabricate results. Use isolated test data; if credentials/devices are missing, implement independent work and label unverified behavior. Run relevant lint/typecheck/build/tests and record actual commands and results (or why not runnable). Update implementation status and relevant docs/decisions. Stop after this task; report changed files, evidence, blockers, manual checks and next task. Do not commit or push unless authorized.
```

**Expected outcome / acceptance criteria:** Passenger sees live updates; unrelated users cannot access; no per-GPS Routes calls. Verify the relevant changed behavior with positive and negative cases; record actual evidence and any unverified platform/provider checks in the ledger.

**Checkpoint:** Review the diff and test evidence before marking P6-T3 PASS.

## P6-T4 — Active ride experience

**Prerequisite:** P6-T3.

**Objective:** Integrate start/complete, pickup/dropoff/no-show, chat, notifications and My Rides live/past views; stop sharing and revoke subscriptions appropriately.

**Codex prompt (copy this block):**

```text
Read PRODUCT_SPEC.md (especially sections 7,11,13,15,23,27), root/nested AGENTS.md, the task ledger and relevant existing code. Discover `.agents/skills/**/SKILL.md`, read applicable skills and required references, and report their exact paths; do not invent skills. Check prerequisite status and git diff; preserve existing work. Plan briefly, then execute ONLY P6-T4. Integrate start/complete, pickup/dropoff/no-show, chat, notifications and My Rides live/past views; stop sharing and revoke subscriptions appropriately. Follow strict TypeScript, explicit migrations, secure DTOs and real integrations where relevant. Never expose secrets, reset existing data, provision paid services, suppress errors or fabricate results. Use isolated test data; if credentials/devices are missing, implement independent work and label unverified behavior. Run relevant lint/typecheck/build/tests and record actual commands and results (or why not runnable). Update implementation status and relevant docs/decisions. Stop after this task; report changed files, evidence, blockers, manual checks and next task. Do not commit or push unless authorized.
```

**Expected outcome / acceptance criteria:** Two-user journey through completion passes. Verify the relevant changed behavior with positive and negative cases; record actual evidence and any unverified platform/provider checks in the ledger.

**Checkpoint:** Review the diff and test evidence before marking P6-T4 PASS.

### P6 phase gate

Review every task in this phase, run applicable cumulative checks, confirm migration safety and integration contracts, and record outstanding blockers. Do not start dependent tasks with failed prerequisites.

# P7 — Community and trust

Spec sections: 16,19,20,24,28. Complete the phase gate before dependent work.

## P7-T0 — Reviews and reputation

**Prerequisite:** P6-T4.

**Objective:** Migrate reviews; enforce completed participation, two-way eligibility, 1–5 rating, tags, no duplicates/self reviews; server aggregates and public review UI.

**Codex prompt (copy this block):**

```text
Read PRODUCT_SPEC.md (especially sections 16,19,20,24,28), root/nested AGENTS.md, the task ledger and relevant existing code. Discover `.agents/skills/**/SKILL.md`, read applicable skills and required references, and report their exact paths; do not invent skills. Check prerequisite status and git diff; preserve existing work. Plan briefly, then execute ONLY P7-T0. Migrate reviews; enforce completed participation, two-way eligibility, 1–5 rating, tags, no duplicates/self reviews; server aggregates and public review UI. Follow strict TypeScript, explicit migrations, secure DTOs and real integrations where relevant. Never expose secrets, reset existing data, provision paid services, suppress errors or fabricate results. Use isolated test data; if credentials/devices are missing, implement independent work and label unverified behavior. Run relevant lint/typecheck/build/tests and record actual commands and results (or why not runnable). Update implementation status and relevant docs/decisions. Stop after this task; report changed files, evidence, blockers, manual checks and next task. Do not commit or push unless authorized.
```

**Expected outcome / acceptance criteria:** Eligibility and reputation tests pass. Verify the relevant changed behavior with positive and negative cases; record actual evidence and any unverified platform/provider checks in the ledger.

**Checkpoint:** Review the diff and test evidence before marking P7-T0 PASS.

## P7-T1 — Saved locations and favourite routes

**Prerequisite:** P7-T0.

**Objective:** Implement private Home/Work/College/custom locations and favourite routes, quick search and privacy controls.

**Codex prompt (copy this block):**

```text
Read PRODUCT_SPEC.md (especially sections 16,19,20,24,28), root/nested AGENTS.md, the task ledger and relevant existing code. Discover `.agents/skills/**/SKILL.md`, read applicable skills and required references, and report their exact paths; do not invent skills. Check prerequisite status and git diff; preserve existing work. Plan briefly, then execute ONLY P7-T1. Implement private Home/Work/College/custom locations and favourite routes, quick search and privacy controls. Follow strict TypeScript, explicit migrations, secure DTOs and real integrations where relevant. Never expose secrets, reset existing data, provision paid services, suppress errors or fabricate results. Use isolated test data; if credentials/devices are missing, implement independent work and label unverified behavior. Run relevant lint/typecheck/build/tests and record actual commands and results (or why not runnable). Update implementation status and relevant docs/decisions. Stop after this task; report changed files, evidence, blockers, manual checks and next task. Do not commit or push unless authorized.
```

**Expected outcome / acceptance criteria:** Saved items persist and are owner-only. Verify the relevant changed behavior with positive and negative cases; record actual evidence and any unverified platform/provider checks in the ledger.

**Checkpoint:** Review the diff and test evidence before marking P7-T1 PASS.

## P7-T2 — Recurring rides

**Prerequisite:** P7-T1.

**Objective:** Migrate schedules; implement weekday/weekly recurrence, timezone-aware instance generation, idempotency, edits/cancellation and publish UI.

**Codex prompt (copy this block):**

```text
Read PRODUCT_SPEC.md (especially sections 16,19,20,24,28), root/nested AGENTS.md, the task ledger and relevant existing code. Discover `.agents/skills/**/SKILL.md`, read applicable skills and required references, and report their exact paths; do not invent skills. Check prerequisite status and git diff; preserve existing work. Plan briefly, then execute ONLY P7-T2. Migrate schedules; implement weekday/weekly recurrence, timezone-aware instance generation, idempotency, edits/cancellation and publish UI. Follow strict TypeScript, explicit migrations, secure DTOs and real integrations where relevant. Never expose secrets, reset existing data, provision paid services, suppress errors or fabricate results. Use isolated test data; if credentials/devices are missing, implement independent work and label unverified behavior. Run relevant lint/typecheck/build/tests and record actual commands and results (or why not runnable). Update implementation status and relevant docs/decisions. Stop after this task; report changed files, evidence, blockers, manual checks and next task. Do not commit or push unless authorized.
```

**Expected outcome / acceptance criteria:** No duplicate instances; each ride independently bookable. Verify the relevant changed behavior with positive and negative cases; record actual evidence and any unverified platform/provider checks in the ledger.

**Checkpoint:** Review the diff and test evidence before marking P7-T2 PASS.

## P7-T3 — Communities

**Prerequisite:** P7-T2.

**Objective:** Migrate communities/membership; implement optional affiliations, membership authorization, visibility and discovery filtering.

**Codex prompt (copy this block):**

```text
Read PRODUCT_SPEC.md (especially sections 16,19,20,24,28), root/nested AGENTS.md, the task ledger and relevant existing code. Discover `.agents/skills/**/SKILL.md`, read applicable skills and required references, and report their exact paths; do not invent skills. Check prerequisite status and git diff; preserve existing work. Plan briefly, then execute ONLY P7-T3. Migrate communities/membership; implement optional affiliations, membership authorization, visibility and discovery filtering. Follow strict TypeScript, explicit migrations, secure DTOs and real integrations where relevant. Never expose secrets, reset existing data, provision paid services, suppress errors or fabricate results. Use isolated test data; if credentials/devices are missing, implement independent work and label unverified behavior. Run relevant lint/typecheck/build/tests and record actual commands and results (or why not runnable). Update implementation status and relevant docs/decisions. Stop after this task; report changed files, evidence, blockers, manual checks and next task. Do not commit or push unless authorized.
```

**Expected outcome / acceptance criteria:** Private community rides inaccessible to outsiders. Verify the relevant changed behavior with positive and negative cases; record actual evidence and any unverified platform/provider checks in the ledger.

**Checkpoint:** Review the diff and test evidence before marking P7-T3 PASS.

## P7-T4 — Sharing and contributions

**Prerequisite:** P7-T3.

**Objective:** Implement public ride links with safe DTOs and deep links; contribution totals and external settlement messaging; no fake payment integration.

**Codex prompt (copy this block):**

```text
Read PRODUCT_SPEC.md (especially sections 16,19,20,24,28), root/nested AGENTS.md, the task ledger and relevant existing code. Discover `.agents/skills/**/SKILL.md`, read applicable skills and required references, and report their exact paths; do not invent skills. Check prerequisite status and git diff; preserve existing work. Plan briefly, then execute ONLY P7-T4. Implement public ride links with safe DTOs and deep links; contribution totals and external settlement messaging; no fake payment integration. Follow strict TypeScript, explicit migrations, secure DTOs and real integrations where relevant. Never expose secrets, reset existing data, provision paid services, suppress errors or fabricate results. Use isolated test data; if credentials/devices are missing, implement independent work and label unverified behavior. Run relevant lint/typecheck/build/tests and record actual commands and results (or why not runnable). Update implementation status and relevant docs/decisions. Stop after this task; report changed files, evidence, blockers, manual checks and next task. Do not commit or push unless authorized.
```

**Expected outcome / acceptance criteria:** Public link redacts private data; totals correct. Verify the relevant changed behavior with positive and negative cases; record actual evidence and any unverified platform/provider checks in the ledger.

**Checkpoint:** Review the diff and test evidence before marking P7-T4 PASS.

## P7-T5 — Safety and blocking

**Prerequisite:** P7-T4.

**Objective:** Implement report user/ride/review, block user, emergency contacts, cancellation reasons, suspicious activity signals and privacy enforcement across search/chat/booking.

**Codex prompt (copy this block):**

```text
Read PRODUCT_SPEC.md (especially sections 16,19,20,24,28), root/nested AGENTS.md, the task ledger and relevant existing code. Discover `.agents/skills/**/SKILL.md`, read applicable skills and required references, and report their exact paths; do not invent skills. Check prerequisite status and git diff; preserve existing work. Plan briefly, then execute ONLY P7-T5. Implement report user/ride/review, block user, emergency contacts, cancellation reasons, suspicious activity signals and privacy enforcement across search/chat/booking. Follow strict TypeScript, explicit migrations, secure DTOs and real integrations where relevant. Never expose secrets, reset existing data, provision paid services, suppress errors or fabricate results. Use isolated test data; if credentials/devices are missing, implement independent work and label unverified behavior. Run relevant lint/typecheck/build/tests and record actual commands and results (or why not runnable). Update implementation status and relevant docs/decisions. Stop after this task; report changed files, evidence, blockers, manual checks and next task. Do not commit or push unless authorized.
```

**Expected outcome / acceptance criteria:** Blocked and reported workflows tested; policy documented. Verify the relevant changed behavior with positive and negative cases; record actual evidence and any unverified platform/provider checks in the ledger.

**Checkpoint:** Review the diff and test evidence before marking P7-T5 PASS.

## P7-T6 — Trip sharing and assistance

**Prerequisite:** P7-T5.

**Objective:** Implement expiring revocable scoped trip links, limited location exposure, emergency assistance shortcut with accurate capability disclosure.

**Codex prompt (copy this block):**

```text
Read PRODUCT_SPEC.md (especially sections 16,19,20,24,28), root/nested AGENTS.md, the task ledger and relevant existing code. Discover `.agents/skills/**/SKILL.md`, read applicable skills and required references, and report their exact paths; do not invent skills. Check prerequisite status and git diff; preserve existing work. Plan briefly, then execute ONLY P7-T6. Implement expiring revocable scoped trip links, limited location exposure, emergency assistance shortcut with accurate capability disclosure. Follow strict TypeScript, explicit migrations, secure DTOs and real integrations where relevant. Never expose secrets, reset existing data, provision paid services, suppress errors or fabricate results. Use isolated test data; if credentials/devices are missing, implement independent work and label unverified behavior. Run relevant lint/typecheck/build/tests and record actual commands and results (or why not runnable). Update implementation status and relevant docs/decisions. Stop after this task; report changed files, evidence, blockers, manual checks and next task. Do not commit or push unless authorized.
```

**Expected outcome / acceptance criteria:** Expiry/revocation and unauthorized access tests pass. Verify the relevant changed behavior with positive and negative cases; record actual evidence and any unverified platform/provider checks in the ledger.

**Checkpoint:** Review the diff and test evidence before marking P7-T6 PASS.

## P7-T7 — Verification and moderation

**Prerequisite:** P7-T6.

**Objective:** Implement real email status, driver/vehicle verification workflow, admin authorization, moderation queues/actions and audit logs; optional phone provider only if configured.

**Codex prompt (copy this block):**

```text
Read PRODUCT_SPEC.md (especially sections 16,19,20,24,28), root/nested AGENTS.md, the task ledger and relevant existing code. Discover `.agents/skills/**/SKILL.md`, read applicable skills and required references, and report their exact paths; do not invent skills. Check prerequisite status and git diff; preserve existing work. Plan briefly, then execute ONLY P7-T7. Implement real email status, driver/vehicle verification workflow, admin authorization, moderation queues/actions and audit logs; optional phone provider only if configured. Follow strict TypeScript, explicit migrations, secure DTOs and real integrations where relevant. Never expose secrets, reset existing data, provision paid services, suppress errors or fabricate results. Use isolated test data; if credentials/devices are missing, implement independent work and label unverified behavior. Run relevant lint/typecheck/build/tests and record actual commands and results (or why not runnable). Update implementation status and relevant docs/decisions. Stop after this task; report changed files, evidence, blockers, manual checks and next task. Do not commit or push unless authorized.
```

**Expected outcome / acceptance criteria:** No fake verified badges; admin access and audit tests pass. Verify the relevant changed behavior with positive and negative cases; record actual evidence and any unverified platform/provider checks in the ledger.

**Checkpoint:** Review the diff and test evidence before marking P7-T7 PASS.

## P7-T8 — Account deletion and privacy closure

**Prerequisite:** P7-T7.

**Objective:** Finalize deletion/anonymization and retention policy across bookings, messages, reviews, sessions and location history; implement user controls and cleanup.

P2-T6 persists password-confirmed, cancellable deletion requests. Review the existing [account settings and deletion handoff](ACCOUNT_SETTINGS.md) before adding fulfillment and retention behavior.

**Codex prompt (copy this block):**

```text
Read PRODUCT_SPEC.md (especially sections 16,19,20,24,28), root/nested AGENTS.md, the task ledger and relevant existing code. Discover `.agents/skills/**/SKILL.md`, read applicable skills and required references, and report their exact paths; do not invent skills. Check prerequisite status and git diff; preserve existing work. Plan briefly, then execute ONLY P7-T8. Finalize deletion/anonymization and retention policy across bookings, messages, reviews, sessions and location history; implement user controls and cleanup. Follow strict TypeScript, explicit migrations, secure DTOs and real integrations where relevant. Never expose secrets, reset existing data, provision paid services, suppress errors or fabricate results. Use isolated test data; if credentials/devices are missing, implement independent work and label unverified behavior. Run relevant lint/typecheck/build/tests and record actual commands and results (or why not runnable). Update implementation status and relevant docs/decisions. Stop after this task; report changed files, evidence, blockers, manual checks and next task. Do not commit or push unless authorized.
```

**Expected outcome / acceptance criteria:** Deletion revokes access and preserves only justified records; privacy tests. Verify the relevant changed behavior with positive and negative cases; record actual evidence and any unverified platform/provider checks in the ledger.

**Checkpoint:** Review the diff and test evidence before marking P7-T8 PASS.

### P7 phase gate

Review every task in this phase, run applicable cumulative checks, confirm migration safety and integration contracts, and record outstanding blockers. Do not start dependent tasks with failed prerequisites.

# P8 — Production readiness

Spec sections: 25,26,27,28,29,32. Complete the phase gate before dependent work.

## P8-T0 — Development seed data

**Prerequisite:** P7-T8.

**Objective:** Create idempotent dev-only fictional Telangana fixtures: 15+ users, 8+ vehicles, 20+ rides, bookings, reviews, chats, notifications, schedules and test geometry; guard against production.

**Codex prompt (copy this block):**

```text
Read PRODUCT_SPEC.md (especially sections 25,26,27,28,29,32), root/nested AGENTS.md, the task ledger and relevant existing code. Discover `.agents/skills/**/SKILL.md`, read applicable skills and required references, and report their exact paths; do not invent skills. Check prerequisite status and git diff; preserve existing work. Plan briefly, then execute ONLY P8-T0. Create idempotent dev-only fictional Telangana fixtures: 15+ users, 8+ vehicles, 20+ rides, bookings, reviews, chats, notifications, schedules and test geometry; guard against production. Follow strict TypeScript, explicit migrations, secure DTOs and real integrations where relevant. Never expose secrets, reset existing data, provision paid services, suppress errors or fabricate results. Use isolated test data; if credentials/devices are missing, implement independent work and label unverified behavior. Run relevant lint/typecheck/build/tests and record actual commands and results (or why not runnable). Update implementation status and relevant docs/decisions. Stop after this task; report changed files, evidence, blockers, manual checks and next task. Do not commit or push unless authorized.
```

**Expected outcome / acceptance criteria:** Seed counts and relationships verified; dev credentials documented. Verify the relevant changed behavior with positive and negative cases; record actual evidence and any unverified platform/provider checks in the ledger.

**Checkpoint:** Review the diff and test evidence before marking P8-T0 PASS.

## P8-T1 — Security audit

**Prerequisite:** P8-T0.

**Objective:** Review auth, CSRF/CORS, rate limits, injection, uploads, mass assignment, logs, secrets, resource and socket access; fix findings and add regression tests.

**Codex prompt (copy this block):**

```text
Read PRODUCT_SPEC.md (especially sections 25,26,27,28,29,32), root/nested AGENTS.md, the task ledger and relevant existing code. Discover `.agents/skills/**/SKILL.md`, read applicable skills and required references, and report their exact paths; do not invent skills. Check prerequisite status and git diff; preserve existing work. Plan briefly, then execute ONLY P8-T1. Review auth, CSRF/CORS, rate limits, injection, uploads, mass assignment, logs, secrets, resource and socket access; fix findings and add regression tests. Follow strict TypeScript, explicit migrations, secure DTOs and real integrations where relevant. Never expose secrets, reset existing data, provision paid services, suppress errors or fabricate results. Use isolated test data; if credentials/devices are missing, implement independent work and label unverified behavior. Run relevant lint/typecheck/build/tests and record actual commands and results (or why not runnable). Update implementation status and relevant docs/decisions. Stop after this task; report changed files, evidence, blockers, manual checks and next task. Do not commit or push unless authorized.
```

**Expected outcome / acceptance criteria:** Security report with severity and unresolved issues. Verify the relevant changed behavior with positive and negative cases; record actual evidence and any unverified platform/provider checks in the ledger.

**Checkpoint:** Review the diff and test evidence before marking P8-T1 PASS.

## P8-T2 — Performance and retention

**Prerequisite:** P8-T1.

**Objective:** Review indexes/EXPLAIN, pooling, pagination, N+1, rendering, images, cache, GPS and provider costs; implement cleanup and document Redis scaling path.

**Codex prompt (copy this block):**

```text
Read PRODUCT_SPEC.md (especially sections 25,26,27,28,29,32), root/nested AGENTS.md, the task ledger and relevant existing code. Discover `.agents/skills/**/SKILL.md`, read applicable skills and required references, and report their exact paths; do not invent skills. Check prerequisite status and git diff; preserve existing work. Plan briefly, then execute ONLY P8-T2. Review indexes/EXPLAIN, pooling, pagination, N+1, rendering, images, cache, GPS and provider costs; implement cleanup and document Redis scaling path. Follow strict TypeScript, explicit migrations, secure DTOs and real integrations where relevant. Never expose secrets, reset existing data, provision paid services, suppress errors or fabricate results. Use isolated test data; if credentials/devices are missing, implement independent work and label unverified behavior. Run relevant lint/typecheck/build/tests and record actual commands and results (or why not runnable). Update implementation status and relevant docs/decisions. Stop after this task; report changed files, evidence, blockers, manual checks and next task. Do not commit or push unless authorized.
```

**Expected outcome / acceptance criteria:** Measured baseline and fixes; no invented benchmarks. Verify the relevant changed behavior with positive and negative cases; record actual evidence and any unverified platform/provider checks in the ledger.

**Checkpoint:** Review the diff and test evidence before marking P8-T2 PASS.

## P8-T3 — Backend integration suite

**Prerequisite:** P8-T2.

**Objective:** Run all spec-required auth, spatial, booking concurrency, state, chat, tracking and review tests on isolated real PostGIS.

**Codex prompt (copy this block):**

```text
Read PRODUCT_SPEC.md (especially sections 25,26,27,28,29,32), root/nested AGENTS.md, the task ledger and relevant existing code. Discover `.agents/skills/**/SKILL.md`, read applicable skills and required references, and report their exact paths; do not invent skills. Check prerequisite status and git diff; preserve existing work. Plan briefly, then execute ONLY P8-T3. Run all spec-required auth, spatial, booking concurrency, state, chat, tracking and review tests on isolated real PostGIS. Follow strict TypeScript, explicit migrations, secure DTOs and real integrations where relevant. Never expose secrets, reset existing data, provision paid services, suppress errors or fabricate results. Use isolated test data; if credentials/devices are missing, implement independent work and label unverified behavior. Run relevant lint/typecheck/build/tests and record actual commands and results (or why not runnable). Update implementation status and relevant docs/decisions. Stop after this task; report changed files, evidence, blockers, manual checks and next task. Do not commit or push unless authorized.
```

**Expected outcome / acceptance criteria:** Recorded commands and actual results; failures fixed or flagged. Verify the relevant changed behavior with positive and negative cases; record actual evidence and any unverified platform/provider checks in the ledger.

**Checkpoint:** Review the diff and test evidence before marking P8-T3 PASS.

## P8-T4 — Frontend and cross-platform audit

**Prerequisite:** P8-T3.

**Objective:** Test forms, search, details, booking, chat, permissions and states; verify adaptive web, Android/iOS builds and accessibility; fix regressions.

**Codex prompt (copy this block):**

```text
Read PRODUCT_SPEC.md (especially sections 25,26,27,28,29,32), root/nested AGENTS.md, the task ledger and relevant existing code. Discover `.agents/skills/**/SKILL.md`, read applicable skills and required references, and report their exact paths; do not invent skills. Check prerequisite status and git diff; preserve existing work. Plan briefly, then execute ONLY P8-T4. Test forms, search, details, booking, chat, permissions and states; verify adaptive web, Android/iOS builds and accessibility; fix regressions. Follow strict TypeScript, explicit migrations, secure DTOs and real integrations where relevant. Never expose secrets, reset existing data, provision paid services, suppress errors or fabricate results. Use isolated test data; if credentials/devices are missing, implement independent work and label unverified behavior. Run relevant lint/typecheck/build/tests and record actual commands and results (or why not runnable). Update implementation status and relevant docs/decisions. Stop after this task; report changed files, evidence, blockers, manual checks and next task. Do not commit or push unless authorized.
```

**Expected outcome / acceptance criteria:** Platform matrix with tested/unverified distinction. Verify the relevant changed behavior with positive and negative cases; record actual evidence and any unverified platform/provider checks in the ledger.

**Checkpoint:** Review the diff and test evidence before marking P8-T4 PASS.

## P8-T5 — End-to-end suite

**Prerequisite:** P8-T4.

**Objective:** Implement Playwright and Maestro where feasible; two-user publish/search/request/accept/chat/start/track/complete/review flow; labelled simulated GPS; negative authorization scenarios.

**Codex prompt (copy this block):**

```text
Read PRODUCT_SPEC.md (especially sections 25,26,27,28,29,32), root/nested AGENTS.md, the task ledger and relevant existing code. Discover `.agents/skills/**/SKILL.md`, read applicable skills and required references, and report their exact paths; do not invent skills. Check prerequisite status and git diff; preserve existing work. Plan briefly, then execute ONLY P8-T5. Implement Playwright and Maestro where feasible; two-user publish/search/request/accept/chat/start/track/complete/review flow; labelled simulated GPS; negative authorization scenarios. Follow strict TypeScript, explicit migrations, secure DTOs and real integrations where relevant. Never expose secrets, reset existing data, provision paid services, suppress errors or fabricate results. Use isolated test data; if credentials/devices are missing, implement independent work and label unverified behavior. Run relevant lint/typecheck/build/tests and record actual commands and results (or why not runnable). Update implementation status and relevant docs/decisions. Stop after this task; report changed files, evidence, blockers, manual checks and next task. Do not commit or push unless authorized.
```

**Expected outcome / acceptance criteria:** Actual E2E results and device limitations recorded. Verify the relevant changed behavior with positive and negative cases; record actual evidence and any unverified platform/provider checks in the ledger.

**Checkpoint:** Review the diff and test evidence before marking P8-T5 PASS.

## P8-T6 — Deployment and operations

**Prerequisite:** P8-T5.

**Objective:** Configure production Docker, health checks, secrets, HTTPS/proxy guidance, migration release process, backups/restore drill, monitoring and rollback; no paid deployment.

**Codex prompt (copy this block):**

```text
Read PRODUCT_SPEC.md (especially sections 25,26,27,28,29,32), root/nested AGENTS.md, the task ledger and relevant existing code. Discover `.agents/skills/**/SKILL.md`, read applicable skills and required references, and report their exact paths; do not invent skills. Check prerequisite status and git diff; preserve existing work. Plan briefly, then execute ONLY P8-T6. Configure production Docker, health checks, secrets, HTTPS/proxy guidance, migration release process, backups/restore drill, monitoring and rollback; no paid deployment. Follow strict TypeScript, explicit migrations, secure DTOs and real integrations where relevant. Never expose secrets, reset existing data, provision paid services, suppress errors or fabricate results. Use isolated test data; if credentials/devices are missing, implement independent work and label unverified behavior. Run relevant lint/typecheck/build/tests and record actual commands and results (or why not runnable). Update implementation status and relevant docs/decisions. Stop after this task; report changed files, evidence, blockers, manual checks and next task. Do not commit or push unless authorized.
```

**Expected outcome / acceptance criteria:** Reproducible staging instructions and safe restore evidence. Verify the relevant changed behavior with positive and negative cases; record actual evidence and any unverified platform/provider checks in the ledger.

**Checkpoint:** Review the diff and test evidence before marking P8-T6 PASS.

## P8-T7 — Documentation closure

**Prerequisite:** P8-T6.

**Objective:** Complete all docs named in section 29, README, ER/architecture diagrams, API and socket contracts, setup and deployment; reconcile implementation ledger.

**Codex prompt (copy this block):**

```text
Read PRODUCT_SPEC.md (especially sections 25,26,27,28,29,32), root/nested AGENTS.md, the task ledger and relevant existing code. Discover `.agents/skills/**/SKILL.md`, read applicable skills and required references, and report their exact paths; do not invent skills. Check prerequisite status and git diff; preserve existing work. Plan briefly, then execute ONLY P8-T7. Complete all docs named in section 29, README, ER/architecture diagrams, API and socket contracts, setup and deployment; reconcile implementation ledger. Follow strict TypeScript, explicit migrations, secure DTOs and real integrations where relevant. Never expose secrets, reset existing data, provision paid services, suppress errors or fabricate results. Use isolated test data; if credentials/devices are missing, implement independent work and label unverified behavior. Run relevant lint/typecheck/build/tests and record actual commands and results (or why not runnable). Update implementation status and relevant docs/decisions. Stop after this task; report changed files, evidence, blockers, manual checks and next task. Do not commit or push unless authorized.
```

**Expected outcome / acceptance criteria:** Documentation matches code and actual tests. Verify the relevant changed behavior with positive and negative cases; record actual evidence and any unverified platform/provider checks in the ledger.

**Checkpoint:** Review the diff and test evidence before marking P8-T7 PASS.

### P8 phase gate

Review every task in this phase, run applicable cumulative checks, confirm migration safety and integration contracts, and record outstanding blockers. Do not start dependent tasks with failed prerequisites.

# PFINAL — Final delivery

Spec sections: 32,33. Complete the phase gate before dependent work.

## PFINAL-T0 — Spec traceability audit

**Prerequisite:** P8-T7.

**Objective:** Map all 33 spec sections and definition-of-done items to implementation files/tests; distinguish mandatory, optional, blocked and deferred; inspect working tree and migrations.

**Codex prompt (copy this block):**

```text
Read PRODUCT_SPEC.md (especially sections 32,33), root/nested AGENTS.md, the task ledger and relevant existing code. Discover `.agents/skills/**/SKILL.md`, read applicable skills and required references, and report their exact paths; do not invent skills. Check prerequisite status and git diff; preserve existing work. Plan briefly, then execute ONLY PFINAL-T0. Map all 33 spec sections and definition-of-done items to implementation files/tests; distinguish mandatory, optional, blocked and deferred; inspect working tree and migrations. Follow strict TypeScript, explicit migrations, secure DTOs and real integrations where relevant. Never expose secrets, reset existing data, provision paid services, suppress errors or fabricate results. Use isolated test data; if credentials/devices are missing, implement independent work and label unverified behavior. Run relevant lint/typecheck/build/tests and record actual commands and results (or why not runnable). Update implementation status and relevant docs/decisions. Stop after this task; report changed files, evidence, blockers, manual checks and next task. Do not commit or push unless authorized.
```

**Expected outcome / acceptance criteria:** Traceability matrix and prioritized remaining gaps. Verify the relevant changed behavior with positive and negative cases; record actual evidence and any unverified platform/provider checks in the ledger.

**Checkpoint:** Review the diff and test evidence before marking PFINAL-T0 PASS.

## PFINAL-T1 — Release candidate verification

**Prerequisite:** PFINAL-T0.

**Objective:** Run clean isolated setup, migrations, seeds, builds, lint, typecheck and tests; verify real external providers and devices where available; fix release-blocking issues without expanding scope.

**Codex prompt (copy this block):**

```text
Read PRODUCT_SPEC.md (especially sections 32,33), root/nested AGENTS.md, the task ledger and relevant existing code. Discover `.agents/skills/**/SKILL.md`, read applicable skills and required references, and report their exact paths; do not invent skills. Check prerequisite status and git diff; preserve existing work. Plan briefly, then execute ONLY PFINAL-T1. Run clean isolated setup, migrations, seeds, builds, lint, typecheck and tests; verify real external providers and devices where available; fix release-blocking issues without expanding scope. Follow strict TypeScript, explicit migrations, secure DTOs and real integrations where relevant. Never expose secrets, reset existing data, provision paid services, suppress errors or fabricate results. Use isolated test data; if credentials/devices are missing, implement independent work and label unverified behavior. Run relevant lint/typecheck/build/tests and record actual commands and results (or why not runnable). Update implementation status and relevant docs/decisions. Stop after this task; report changed files, evidence, blockers, manual checks and next task. Do not commit or push unless authorized.
```

**Expected outcome / acceptance criteria:** Release candidate evidence with explicit pass/fail/blocked status. Verify the relevant changed behavior with positive and negative cases; record actual evidence and any unverified platform/provider checks in the ledger.

**Checkpoint:** Review the diff and test evidence before marking PFINAL-T1 PASS.

## PFINAL-TFINAL — Final handoff

**Prerequisite:** PFINAL-T1.

**Objective:** Produce final delivery report, feature inventory, test evidence, setup commands, deployment/rollback guide, known limitations and next actions; do not claim production readiness if gates fail.

**Codex prompt (copy this block):**

```text
Read PRODUCT_SPEC.md (especially sections 32,33), root/nested AGENTS.md, the task ledger and relevant existing code. Discover `.agents/skills/**/SKILL.md`, read applicable skills and required references, and report their exact paths; do not invent skills. Check prerequisite status and git diff; preserve existing work. Plan briefly, then execute ONLY PFINAL-TFINAL. Produce final delivery report, feature inventory, test evidence, setup commands, deployment/rollback guide, known limitations and next actions; do not claim production readiness if gates fail. Follow strict TypeScript, explicit migrations, secure DTOs and real integrations where relevant. Never expose secrets, reset existing data, provision paid services, suppress errors or fabricate results. Use isolated test data; if credentials/devices are missing, implement independent work and label unverified behavior. Run relevant lint/typecheck/build/tests and record actual commands and results (or why not runnable). Update implementation status and relevant docs/decisions. Stop after this task; report changed files, evidence, blockers, manual checks and next task. Do not commit or push unless authorized.
```

**Expected outcome / acceptance criteria:** Complete handoff and explicit go/no-go decision; no unauthorized deployment. Verify the relevant changed behavior with positive and negative cases; record actual evidence and any unverified platform/provider checks in the ledger.

**Checkpoint:** Review the diff and test evidence before marking PFINAL-TFINAL PASS.

### PFINAL phase gate

Review every task in this phase, run applicable cumulative checks, confirm migration safety and integration contracts, and record outstanding blockers. Do not start dependent tasks with failed prerequisites.

## Final release rule

The release is GO only if the mandatory definition of done in section 32 is evidenced, critical security/data integrity defects are closed, and platform/provider limitations are explicitly accepted by the owner. Otherwise mark NO-GO and list remediation tasks. No production deployment is authorized by this playbook.
