#!/usr/bin/env bash
# Install only the 9 personal skills recorded on this machine, excluding Gentle.
# Usage: bash install-my-skills.sh
# Requires Node.js/npm (npx), Git, and internet access. No sudo needed.
# Fetches current upstream versions, not the original installed revisions.
set -euo pipefail

if ! command -v npx >/dev/null 2>&1; then
  printf 'Error: install Node.js and npm first (npx is required).\n' >&2
  exit 1
fi

while read -r repository skill; do
  printf '\nInstalling %s from %s...\n' "$skill" "$repository"
  # Keep the installer from consuming the remaining skills on the loop's stdin.
  npx --yes skills add "$repository" --skill "$skill" --global --yes </dev/null
done <<'SKILLS'
vercel-labs/agent-browser agent-browser
auth0/agent-skills auth0
Leonxlnx/taste-skill design-taste-frontend
affaan-m/ECC docker-patterns
vercel-labs/skills find-skills
anthropics/skills frontend-design
microsoft/playwright-cli playwright-cli
nextlevelbuilder/ui-ux-pro-max-skill ui-ux-pro-max
vercel-labs/agent-skills web-design-guidelines
SKILLS

printf '\nAll 9 personal skills installed successfully.\n'
