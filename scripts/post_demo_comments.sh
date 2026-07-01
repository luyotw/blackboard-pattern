#!/usr/bin/env bash
set -euo pipefail

if [[ $# -ne 2 ]]; then
  echo "Usage: $0 <owner/repo> <issue-number>" >&2
  exit 2
fi

repo="$1"
issue="$2"
root="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"

for comment in "$root"/examples/comments/*.md; do
  echo "Posting $(basename "$comment") to #$issue"
  gh issue comment "$issue" --repo "$repo" --body-file "$comment"
done
