# Module: leads (Phase 8)

**Purpose:** marketing numbers, ONLY with explicit consent

**Owns tables:** leads

**Depends on:** scan

## Rules
- Other modules import ONLY from `index.ts`.
- Other modules never query this module's tables.
- Changing a table? Add a migration in `backend/db/migrations/leads/`.
- Emit events (e.g. `leads.changed`) instead of calling modules that depend on you.
