# Module: safety (Phase 3)

**Purpose:** rate limits, CAPTCHA, block and report

**Owns tables:** blocks, reports, rate_limits

**Depends on:** scan, calls

## Rules
- Other modules import ONLY from `index.ts`.
- Other modules never query this module's tables.
- Changing a table? Add a migration in `backend/db/migrations/safety/`.
- Emit events (e.g. `safety.changed`) instead of calling modules that depend on you.
