# Decision log (date | what changed | why)

2026-12-05 | Modular monolith, PostgreSQL, LiveKit, own domain in QR | easy for one developer to change
2026-12-05 | Plain SQL migrations per module (not Prisma) | each module keeps its own migration folder
2026-12-05 | OTP_PROVIDER=test (code 123456) in Phase 1, blocked in production | build without paid SMS; real provider before launch
2026-12-05 | Rate limits in memory for now | single server; move to Redis in Phase 3
2026-12-05 | tsconfig strict=false for now | fewer first-run errors; tighten later
