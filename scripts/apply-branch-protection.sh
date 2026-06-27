#!/usr/bin/env bash
#
# Lock down `main` so the code stays open but the project's direction stays the
# maintainer's: every change needs a PR + a code-owner approving review + green CI,
# with force-pushes and deletions disabled.
#
# Requires the GitHub CLI (`gh`) authenticated as the repo owner.
#
#   bash scripts/apply-branch-protection.sh <owner> <repo> [branch]
#
# Env knobs:
#   ENFORCE_ADMINS=true     also bind admins to the rules (default: false, so a
#                           SOLO maintainer can still merge their own PRs — GitHub
#                           forbids approving your own PR. Set true once you have ≥2 reviewers.)
#   REQUIRED_REVIEWS=1      approving reviews required (default: 1)
#
set -euo pipefail

OWNER="${1:?usage: apply-branch-protection.sh <owner> <repo> [branch]}"
REPO="${2:?usage: apply-branch-protection.sh <owner> <repo> [branch]}"
BRANCH="${3:-main}"
ENFORCE_ADMINS="${ENFORCE_ADMINS:-false}"
REQUIRED_REVIEWS="${REQUIRED_REVIEWS:-1}"

echo "Applying branch protection to ${OWNER}/${REPO}@${BRANCH} (enforce_admins=${ENFORCE_ADMINS}) …"

gh api -X PUT "repos/${OWNER}/${REPO}/branches/${BRANCH}/protection" \
  -H "Accept: application/vnd.github+json" \
  --input - <<JSON
{
  "required_status_checks": { "strict": true, "contexts": ["verify"] },
  "enforce_admins": ${ENFORCE_ADMINS},
  "required_pull_request_reviews": {
    "required_approving_review_count": ${REQUIRED_REVIEWS},
    "require_code_owner_reviews": true,
    "dismiss_stale_reviews": true
  },
  "restrictions": null,
  "allow_force_pushes": false,
  "allow_deletions": false,
  "required_linear_history": true,
  "required_conversation_resolution": true
}
JSON

echo "✓ Done. Review under Settings → Branches → Branch protection rules."
