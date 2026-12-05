// FEATURE FLAGS: switch whole modules on/off without deleting code.
// Each phase sets its flag to true when ready. Env vars (FEATURE_*) override these.
const on = (name: string, fallback: boolean) =>
  process.env[`FEATURE_${name}`] ? process.env[`FEATURE_${name}`] === 'true' : fallback;

export const features = {
  messaging: on('MESSAGING', true),   // Phase 4
  calls: on('CALLS', false),          // Phase 6 masked audio
  video: on('VIDEO', false),          // Phase 7 home video (needs calls)
  leads: on('LEADS', false),          // Phase 8 consented marketing numbers
  services: on('SERVICES', false),    // Phase 10 challan/FASTag APIs
  shop: on('SHOP', false),            // Phase 10 sticker store
};
