#!/usr/bin/env bash
# Test the gate script on temp dirs: planted problems must fail, a clean dir must pass.
set -uo pipefail
here=$(cd "$(dirname "$0")" && pwd)
gate="$here/../publish-gate-check.sh"
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
fails=0
expect() { # name, wanted exit, actual exit
  if [ "$2" = "$3" ]; then echo "ok   $1"; else echo "FAIL $1 (wanted exit $2, got $3)"; fails=1; fi
}
run() { "$gate" "$@" >"$tmp/out" 2>&1; echo $?; }

# Plant a home path and a task label, built from parts so this file stays clean.
mkdir "$tmp/bad" && printf 'see %s\n' "/Users/""someone/project" >"$tmp/bad/a.md"
expect "private path fails" 1 "$(run -i 4 "$tmp/bad")"
grep -q "item 4" "$tmp/out" || { echo "FAIL item 4 not named"; fails=1; }

mkdir "$tmp/lab" && printf 'done in %s\n' "chat-""119" >"$tmp/lab/a.md"
expect "label fails" 1 "$(run -i 5 "$tmp/lab")"

# The product name is allowed. A task label or item id is still a label.
mkdir "$tmp/name" && printf 'built with %s and %s\n' "Kiro"" Crew" "kiro""crew" >"$tmp/name/a.md"
expect "product name passes" 0 "$(run -i 5 "$tmp/name")"
mkdir "$tmp/wi" && printf 'see %s\n' "work"" item" >"$tmp/wi/a.md"
expect "task label fails" 1 "$(run -i 5 "$tmp/wi")"
mkdir "$tmp/id" && printf 'see %s\n' "it_""4e1dfd94" >"$tmp/id/a.md"
expect "item id label fails" 1 "$(run -i 5 "$tmp/id")"

# Agent-tooling words are labels too. Built from parts so this file stays clean.
for w in "wor""ker" "bri""ef" "ses""sion"; do
  mkdir "$tmp/w-$w" && printf 'a fresh %s did it\n' "$w" >"$tmp/w-$w/a.md"
  expect "label word $w fails" 1 "$(run -i 5 "$tmp/w-$w")"
done

mkdir "$tmp/ok" && printf 'hello\n' >"$tmp/ok/a.md"
expect "clean dir passes" 0 "$(run "$tmp/ok")"

# Item 8: a commit whose author date is 10 days before its commit date.
git init -q "$tmp/repo" && cd "$tmp/repo" || exit 1
git config user.email t@example.com && git config user.name t && git config commit.gpgsign false
echo x >f && git add f
GIT_AUTHOR_DATE="2020-01-01T00:00:00" GIT_COMMITTER_DATE="2020-01-11T00:00:00" git commit -q -m "old"
expect "backdated commit fails" 1 "$(run -i 8 "$tmp/repo")"
git update-ref -d HEAD && git commit -q -m "fresh"
expect "fresh commit passes" 0 "$(run -i 8 "$tmp/repo")"

# Item 5 in a commit message.
echo z >f && git add f && git commit -q -m "fix from $(printf 'chat-''7')"
expect "label in commit message fails" 1 "$(run -i 5 "$tmp/repo")"

# Assisted-by trailer: malformed warns but exits 0; a good one does not warn.
printf 'x\n\n%s\n' "Assisted-by: Kiro" >m && echo a >f && git add f && git commit -q -F m
expect "bad trailer exits 0" 0 "$(run -i 8 "$tmp/repo")"
grep -q "WARN trailer" "$tmp/out" || { echo "FAIL bad trailer not warned"; fails=1; }
printf 'x\n\n%s\n' "Assisted-by: Kiro:auto" >m && echo b >f && git add f && git commit -q --amend -F m
run -i 8 "$tmp/repo" >/dev/null
grep -q "WARN trailer" "$tmp/out" && { echo "FAIL good trailer warned"; fails=1; }

exit "$fails"
