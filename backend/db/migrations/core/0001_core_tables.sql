-- CORE module tables (Phase 1). Only the core module reads or writes these.
-- Other modules refer to users only by user_id (no joins across modules).

CREATE TABLE users (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  phone       text UNIQUE NOT NULL,              -- +91XXXXXXXXXX; anonymised on account deletion
  name        text,
  address     text,
  city        text,
  pincode     text,
  photo_url   text,
  status      text NOT NULL DEFAULT 'active' CHECK (status IN ('active','deleted','blocked')),
  created_at  timestamptz NOT NULL DEFAULT now(),
  updated_at  timestamptz NOT NULL DEFAULT now(),
  deleted_at  timestamptz
);

-- One row per OTP sent. Only a hash of the code is stored, never the code.
CREATE TABLE otp_requests (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  phone        text NOT NULL,
  code_hash    text NOT NULL,
  expires_at   timestamptz NOT NULL,
  attempts     int NOT NULL DEFAULT 0,
  consumed_at  timestamptz,
  created_at   timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX otp_requests_phone_created ON otp_requests (phone, created_at DESC);

-- Login sessions. Refresh token is stored as a hash; logout or delete revokes it.
CREATE TABLE sessions (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id       uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  refresh_hash  text NOT NULL UNIQUE,
  device_label  text,
  expires_at    timestamptz NOT NULL,
  revoked_at    timestamptz,
  created_at    timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX sessions_user ON sessions (user_id);

-- Phones that run the app (push token used by the notify module in Phase 4).
CREATE TABLE devices (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id       uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  platform      text NOT NULL CHECK (platform IN ('android','ios','web')),
  push_token    text NOT NULL UNIQUE,
  created_at    timestamptz NOT NULL DEFAULT now(),
  last_seen_at  timestamptz NOT NULL DEFAULT now()
);

-- Owner preferences: do-not-disturb and language.
CREATE TABLE settings (
  user_id      uuid PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  dnd_enabled  boolean NOT NULL DEFAULT false,
  dnd_start    time NOT NULL DEFAULT '22:00',
  dnd_end      time NOT NULL DEFAULT '07:00',
  language     text NOT NULL DEFAULT 'en',
  updated_at   timestamptz NOT NULL DEFAULT now()
);
