# Module: admin (Phase 9)

**Purpose:** batch creation, search any QR, revoke, abuse reports

**Owns tables:** admins, audit_log

**Depends on:** qr, safety

## Rules
- Other modules import ONLY from `index.ts`.
- Other modules never query this module's tables.
- Changing a table? Add a migration in `backend/db/migrations/admin/`.
- Emit events (e.g. `admin.changed`) instead of calling modules that depend on you.
