// EVENTS: modules talk to each other through events, not by reading each other's tables.
// Example: core emits 'user.deleted'; later the qr / assets modules listen and clean up their own data.
import { EventEmitter } from 'events';
export const events = new EventEmitter();
export type UserDeletedEvent = { userId: string };
