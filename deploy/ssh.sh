#!/usr/bin/env bash
set -euo pipefail
DEPLOY_ROOT="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.." && pwd)"
exec ssh -i "$DEPLOY_ROOT/deploy/keys/auruah_ed25519" \
  -o IdentitiesOnly=yes -o BatchMode=yes \
  -o UserKnownHostsFile="$DEPLOY_ROOT/deploy/keys/known_hosts" \
  -o StrictHostKeyChecking=yes "$@"
