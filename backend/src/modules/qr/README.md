# Module: qr (Phase 2)

**Purpose:** bulk token generation, print PDF, activate, revoke

**Owns tables:** qr_batches, qr_codes

**Depends on:** assets

## Rules
- Other modules import ONLY from `index.ts`.
- Other modules never query this module's tables.
- Changing a table? Add a migration in `backend/db/migrations/qr/`.
- Emit events (e.g. `qr.changed`) instead of calling modules that depend on you.
