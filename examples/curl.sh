#!/usr/bin/env bash
# Run Social Follower Tracker and print the rows as JSON.
# Usage: APIFY_TOKEN=... ./curl.sh
set -euo pipefail
: "${APIFY_TOKEN:?Set APIFY_TOKEN (Apify Console > Settings > API & Integrations)}"

curl -sS --fail-with-body -X POST \
  "https://api.apify.com/v2/acts/duongtuanvu1111~social-follower-tracker/run-sync-get-dataset-items" \
  -H "Authorization: Bearer ${APIFY_TOKEN}" \
  -H "Content-Type: application/json" \
  -d '{
    "profileUrls": [
      "https://www.youtube.com/@MrBeast",
      "https://bsky.app/profile/bsky.app",
      "https://t.me/durov",
      "https://www.twitch.tv/shroud",
      "https://github.com/torvalds"
    ],
    "onlyChanges": false
  }'
echo
