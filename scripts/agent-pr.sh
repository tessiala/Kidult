#!/usr/bin/env bash
set -euo pipefail

: "${AGENT_MODE:?}"
: "${AGENT_SLUG:?}"
: "${OUTPUT_PATH:?}"
: "${GITHUB_REPOSITORY:?}"

branch="agent/${AGENT_MODE}-${AGENT_SLUG}-$(date -u +%Y%m%d%H%M%S)"
git config user.name "github-actions[bot]"
git config user.email "41898282+github-actions[bot]@users.noreply.github.com"
git checkout -b "$branch"
git add -- "$OUTPUT_PATH"
if git diff --cached --quiet; then
  echo "Aucun changement à publier."
  exit 0
fi
git commit -m "feat: add ${AGENT_MODE} draft ${AGENT_SLUG}"
git push -u origin "$branch"
cat > /tmp/kidult-pr-title.txt <<'__PR_TITLE__'
Agent Kidult : nouveau brouillon éditorial
__PR_TITLE__
cat > /tmp/kidult-pr-body.md <<'__PR_BODY__'
## Summary
- Brouillon généré manuellement par le workflow éditorial.
- Les sources et les faits doivent être vérifiés avant publication.

## Verification
- La CI exécute les tests, la validation Astro et le build.

## Publication
- Cette pull request est un brouillon.
- Tout article généré conserve `draft: true` jusqu’à une relecture humaine explicite.
__PR_BODY__
gh pr create --repo "$GITHUB_REPOSITORY" --draft --base main --head "$branch" --title "$(cat /tmp/kidult-pr-title.txt)" --body-file /tmp/kidult-pr-body.md
