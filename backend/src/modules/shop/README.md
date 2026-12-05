# Module: shop (Phase 10)

**Purpose:** sticker store and Razorpay payments

**Owns tables:** products, orders

**Depends on:** core, qr

## Rules
- Other modules import ONLY from `index.ts`.
- Other modules never query this module's tables.
- Changing a table? Add a migration in `backend/db/migrations/shop/`.
- Emit events (e.g. `shop.changed`) instead of calling modules that depend on you.
