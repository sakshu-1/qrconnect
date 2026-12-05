# QR Connect
Scan a sticker on a car or home, message or call the owner, numbers stay hidden.

## Map (read this first)
- docs/        plans and checklists   -> start with docs/SETUP_CHECKLIST.md
- backend/     NestJS API; one folder per MODULE in src/modules/
- web/         Next.js public scan page (opened by the QR, no app needed)
- mobile/      Flutter owner app (purple glassmorphism, see mobile/lib/theme)
- infra/       domain, Cloudflare, hosting notes
- scripts/     one-off tools (QR batch generator etc.)

## How to change things later
1. Find the module in docs/MODULES.md (it lists owned tables and dependencies).
2. Edit only that module's folder + its folder in backend/db/migrations/.
3. Never read another module's tables; call its index.ts instead.
4. Turn features on/off in backend/src/config/features.ts, not by deleting code.
5. Write the change in docs/DECISIONS.md (one line is enough).
