# Module: calls (Phase 6)

**Purpose:** masked audio/video via LiveKit, one-time tokens

**Owns tables:** call_sessions, call_events

**Depends on:** safety, notify

## Rules
- Other modules import ONLY from `index.ts`.
- Other modules never query this module's tables.
- Changing a table? Add a migration in `backend/db/migrations/calls/`.
- Emit events (e.g. `calls.changed`) instead of calling modules that depend on you.
