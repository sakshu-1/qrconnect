# Module: messaging (Phase 4)

**Purpose:** preset and custom messages, owner replies, do-not-disturb

**Owns tables:** messages, presets

**Depends on:** notify

## Rules
- Other modules import ONLY from `index.ts`.
- Other modules never query this module's tables.
- Changing a table? Add a migration in `backend/db/migrations/messaging/`.
- Emit events (e.g. `messaging.changed`) instead of calling modules that depend on you.
