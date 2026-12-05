# Module: services (Phase 10)

**Purpose:** challan / FASTag / PUC via paid data APIs

**Owns tables:** service_cache

**Depends on:** core

## Rules
- Other modules import ONLY from `index.ts`.
- Other modules never query this module's tables.
- Changing a table? Add a migration in `backend/db/migrations/services/`.
- Emit events (e.g. `services.changed`) instead of calling modules that depend on you.
