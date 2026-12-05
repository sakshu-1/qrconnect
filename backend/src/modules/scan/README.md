# Module: scan (Phase 3)

**Purpose:** public scan page, OTP-or-skip, reason picker

**Owns tables:** scans, scanner_sessions

**Depends on:** qr, safety, messaging

## Rules
- Other modules import ONLY from `index.ts`.
- Other modules never query this module's tables.
- Changing a table? Add a migration in `backend/db/migrations/scan/`.
- Emit events (e.g. `scan.changed`) instead of calling modules that depend on you.
