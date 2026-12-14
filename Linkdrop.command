#!/bin/zsh
set -eu
cd "${0:A:h}"
export PATH="/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin:/usr/sbin:/sbin:$PATH"
if ! command -v node >/dev/null || ! command -v gh >/dev/null; then
  echo "Node.js 22 이상과 GitHub CLI(gh)가 필요합니다."
  exit 1
fi
exec node ./publisher.mjs --open
