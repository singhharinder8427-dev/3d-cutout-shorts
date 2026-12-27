#!/usr/bin/env bash
# Every video ever made or started, on ANY branch, not only main (user, 27 Dec 2026: ideas already made were offered again).
# Run before offering ideas: bash tools/made.sh        One line per video: folder, title.
cd "$(dirname "$0")/.."; git fetch -q origin '+refs/heads/*:refs/remotes/origin/*'
for b in $(git for-each-ref --format='%(refname)' refs/remotes/origin); do git ls-tree -d --name-only "$b" videos/ 2>/dev/null | sed "s#\$# $b#"; done | sort -u -k1,1 | while read -r v b; do printf '%-28s %s\n' "${v#videos/}" "$(git show "$b:$v/title.txt" 2>/dev/null | head -1)"; done
echo "--- topics handed to makers"; for b in $(git for-each-ref --format='%(refname)' refs/remotes/origin); do git ls-tree -r --name-only "$b" inspector/batches 2>/dev/null | grep batch.json | while read -r f; do git show "$b:$f" | python3 -c "import json,sys; d=json.load(sys.stdin); [print(d['batch'], v['slug'], '|', v['title']) for v in d['videos']]"; done; done | sort -u
