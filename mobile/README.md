# Mobile (Flutter): owner app, Phase 5
lib/theme/      colors, fonts, glass styles (single place to restyle the app)
lib/core/       API client, auth storage, routing
lib/features/   one folder per screen group: home, activate, activity, settings, call
Rule: a feature folder never imports another feature folder; share code via lib/core.
