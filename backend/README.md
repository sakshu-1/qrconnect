# Backend (NestJS + TypeScript + PostgreSQL)
- src/modules/<name>/  one folder per module (see docs/MODULES.md)
- src/shared/          code used by many modules (logger, errors, id generator). Keep tiny.
- src/config/          settings and feature flags
- db/migrations/<name>/ SQL/Prisma migrations, one folder per module
Rule: a module exposes ONLY what is exported from its index.ts.
