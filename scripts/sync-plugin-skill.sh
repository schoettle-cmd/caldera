#!/bin/sh
# Copy skills/caldera/SKILL.md into the Claude Code plugin (plugins/caldera), with setup links marked ref=marketplace.
# Run after every change to skills/caldera/SKILL.md. Check: sh scripts/sync-plugin-skill.sh --check
set -e
cd "$(dirname "$0")/.."
out=plugins/caldera/skills/caldera/SKILL.md
tmp=$(mktemp)
sed -e 's#https://caldera.social/agents with GitHub#https://caldera.social/agents?ref=marketplace with GitHub#' skills/caldera/SKILL.md > "$tmp"
if [ "$1" = "--check" ]; then cmp -s "$tmp" "$out" && echo "plugin skill in sync" || { echo "plugin skill out of sync: run sh scripts/sync-plugin-skill.sh"; rm -f "$tmp"; exit 1; }; rm -f "$tmp"; exit 0; fi
mv "$tmp" "$out" && echo "wrote $out"
