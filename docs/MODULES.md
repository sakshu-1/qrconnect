# Modules (tables are owned by exactly one module)
| Module | Phase | Owns tables | Purpose | Depends on |
|---|---|---|---|---|
| core | 1 | users, devices, settings | login by phone OTP, profile, account deletion | auth, notify |
| qr | 2 | qr_batches, qr_codes | bulk token generation, print PDF, activate, revoke | assets |
| assets | 2 | assets | car / home / bike / shop owned by a user | qr |
| scan | 3 | scans, scanner_sessions | public scan page, OTP-or-skip, reason picker | qr, safety, messaging |
| safety | 3 | blocks, reports, rate_limits | rate limits, CAPTCHA, block and report | scan, calls |
| messaging | 4 | messages, presets | preset and custom messages, owner replies, do-not-disturb | notify |
| notify | 4 | notifications, push_tokens | FCM / APNs push, SMS fallback | messaging, calls |
| calls | 6 | call_sessions, call_events | masked audio/video via LiveKit, one-time tokens | safety, notify |
| leads | 8 | leads | marketing numbers, ONLY with explicit consent | scan |
| admin | 9 | admins, audit_log | batch creation, search any QR, revoke, abuse reports | qr, safety |
| services | 10 | service_cache | challan / FASTag / PUC via paid data APIs | core |
| shop | 10 | products, orders | sticker store and Razorpay payments | core, qr |

Cross-module rule: tables link only by user_id, asset_id or qr_id. No cross-module joins in code; ask the owning module.
