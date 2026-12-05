# Module: core (Phase 1) - BUILT
**Purpose:** owner login by phone OTP, profile, settings, devices, account deletion.
**Owns tables:** users, otp_requests, sessions, devices, settings  (db/migrations/core/)
**Public API (index.ts):** CoreModule, JwtGuard, CurrentUserId, UsersService
**Emits events:** user.deleted { userId }  (other modules listen and clean their own data)

## Routes
POST /auth/otp/request, /auth/otp/verify, /auth/refresh, /auth/logout
GET/PATCH /me, GET/PATCH /me/settings, POST /me/devices, DELETE /me

## Where to change things
- OTP rules (expiry, limits): top of auth.service.ts
- How the OTP is sent: otp-provider.ts
- Country / phone format: phone.ts
- Editable profile fields: PROFILE_FIELDS in users.service.ts (+ a new migration)
- Login length: ACCESS_TTL / REFRESH_DAYS in auth.service.ts
