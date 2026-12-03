#!/usr/bin/env bash
# Update and redeploy the WinterBound wiki on the LXC. Usage: ./deploy.sh [branch]
# The default is the active development branch: main intentionally stays at alpha.4 and has no wiki.
# Expects a clone of the pack repository; builds strictly before swapping the running container.
set -euo pipefail
branch="${1:-claude/project-thread-nhqvuo}"
cd "$(dirname "$0")/.."
git fetch --quiet origin "$branch"
git checkout --quiet "$branch"
git pull --quiet --ff-only origin "$branch"
cd wiki
docker compose build --pull
docker compose up -d
docker image prune -f >/dev/null
echo "Wiki deployed from $(git rev-parse --short HEAD) on port 8080."
