#!/usr/bin/env bash
# Point git at the tracked hooks in scripts/hooks (pre-push runs the publish gate checks).
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"
git config core.hooksPath scripts/hooks
echo "hooks installed: core.hooksPath=scripts/hooks"
