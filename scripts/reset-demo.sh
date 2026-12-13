#!/usr/bin/env bash
# Run before every demo: fresh data stamped "today", then pre-write Arjun's call script.
set -euo pipefail
cd "$(dirname "$0")/.."
node --env-file=.env.local scripts/setup-db.mjs --reset
URL="${1:-https://weekday-ai-recruiter.vercel.app}"
curl -sf -X POST "$URL/api/candidates/1/prep" -o /dev/null && echo "Arjun's call script ready"
