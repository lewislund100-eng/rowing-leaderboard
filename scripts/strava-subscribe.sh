#!/usr/bin/env bash
# Register the Strava webhook (run once AFTER the app is deployed and reachable).
# Usage: STRAVA_CLIENT_ID=.. STRAVA_CLIENT_SECRET=.. STRAVA_VERIFY_TOKEN=.. ./scripts/strava-subscribe.sh https://your-app.onrender.com
set -euo pipefail
curl -sS -X POST https://www.strava.com/api/v3/push_subscriptions \
  -F client_id="$STRAVA_CLIENT_ID" -F client_secret="$STRAVA_CLIENT_SECRET" \
  -F callback_url="$1/api/webhooks/strava" -F verify_token="$STRAVA_VERIFY_TOKEN"
