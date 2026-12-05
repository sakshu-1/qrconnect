# Module: assets (Phase 2)

**Purpose:** car / home / bike / shop owned by a user

**Owns tables:** assets

**Depends on:** qr

## Rules
- Other modules import ONLY from `index.ts`.
- Other modules never query this module's tables.
- Changing a table? Add a migration in `backend/db/migrations/assets/`.
- Emit events (e.g. `assets.changed`) instead of calling modules that depend on you.
