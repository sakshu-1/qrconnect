# Module: notify (Phase 4)

**Purpose:** FCM / APNs push, SMS fallback

**Owns tables:** notifications, push_tokens

**Depends on:** messaging, calls

## Rules
- Other modules import ONLY from `index.ts`.
- Other modules never query this module's tables.
- Changing a table? Add a migration in `backend/db/migrations/notify/`.
- Emit events (e.g. `notify.changed`) instead of calling modules that depend on you.
