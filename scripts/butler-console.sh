#!/usr/bin/env bash
set -euo pipefail
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
exec "${NODE:-node}" "$SCRIPT_DIR/butler-console.mjs" "$@"