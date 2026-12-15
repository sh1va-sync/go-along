# goAlong — Codex development execution playbook

Source: PRODUCT_SPEC.md, sections 1–33. This plan preserves the specified Expo/NestJS/PostgreSQL/PostGIS modular monolith and original P0–P8 roadmap. PFINAL is an added release gate. Task boundaries, order and acceptance gates are planning decisions, not claims about existing code.

# Persistent agent contract

Every task prompt below is standalone. Skills are discovered from `.agents/skills` rather than guessed: the repository itself was not supplied, so actual skill names and contents are unknown. Codex must read applicable SKILL.md files and their required references before acting, record which it used, and report absent skills. PRODUCT_SPEC.md and AGENTS.md remain authoritative; report conflicts rather than silently changing scope.

Use `docs/IMPLEMENTATION_STATUS.md` as the ledger with task ID, status (TODO / IN_PROGRESS / PASS / BLOCKED / FAIL), dependencies, changed files, commands/results, manual checks, blockers and next task. P0-T0 may create the initial ledger only after inventory. Maintain `docs/DECISIONS.md` for choices and trade-offs. Never record secrets.

External gates: Google Cloud billing and restricted keys, compliant route geometry storage, email delivery, media storage, Expo push credentials, Android/iOS devices and deployment approval. No billable provisioning or destructive database operations without approval. Optional Google sign-in, phone OTP, browser push, instant booking and dark mode are not mandatory release blockers unless explicitly enabled; payments remain external. Confirm actual provider terms and capabilities before implementing storage or claiming verification.
