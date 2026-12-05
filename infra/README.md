# Infra
## Domain and Cloudflare
- DNS: A/CNAME for the web app. Proxy ON (orange cloud).
- SSL/TLS mode: Full (strict). Turn on Always Use HTTPS and HSTS.
- Never put a third-party URL shortener in the QR. QR = https://<your-domain>/q/<token> only.
- If hosting changes, change DNS only; printed stickers keep working.
## Monitoring
- UptimeRobot (free) on https://<your-domain>/q/healthcheck
- Sentry for errors (Phase 11)
