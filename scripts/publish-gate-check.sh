#!/usr/bin/env bash
# Publish gate checks that a script can do: items 4, 5 and 8.
#   4  no private paths (home folders, drive letters, workspace folders) in text files
#   5  no chat or task labels in text files or commit messages
#   8  no backdated or future-dated commits
# Usage: publish-gate-check.sh [-r RANGE] [-i 4,5,8] [DIR]
#   DIR    folder to scan (default: the current folder)
#   RANGE  git revision range for items 5 and 8 (for example origin/main..HEAD).
#          Default: all commits reachable from HEAD. Not a git repo: commits are skipped.
# Exit 0: clean. Exit 1: a finding. Exit 2: bad usage.
#
# shortcut: patterns are fixed in this file and there is no allow-list. Add a
# per-line marker when a real false positive shows up.
# Patterns are written as [/]x[/] so this file does not match itself.
set -euo pipefail

range=""
items="4,5,8"
while getopts "r:i:" opt; do
  case "$opt" in
    r) range="$OPTARG" ;;
    i) items="$OPTARG" ;;
    *) echo "usage: $0 [-r RANGE] [-i 4,5,8] [DIR]" >&2; exit 2 ;;
  esac
done
shift $((OPTIND - 1))
dir="${1:-.}"
cd "$dir"

fail=0
want() { [[ ",$items," == *",$1,"* ]]; }
report() { echo "FAIL item $1: $2"; fail=1; }

in_git=0
git rev-parse --is-inside-work-tree >/dev/null 2>&1 && in_git=1

# Text files to scan: tracked plus untracked-not-ignored in a git repo, else every file.
list_files() {
  if [ "$in_git" = 1 ]; then
    git ls-files -z --cached --others --exclude-standard
  else
    find . -type f -not -path './.git/*' -print0
  fi
}

# Item 4. Home folders, drive letters, and agent workspace folders.
path_re='[/]Users[/][A-Za-z0-9._-]+|[/]home[/][A-Za-z0-9._-]+[/]|[A-Za-z]:[\\][\\]?Users[\\]|[.]kiro[/]crew|[/]workspace[/]migration'
# Item 5. Chat and task labels from the agent tooling. The first agent-tooling word is singular only: its plural is a Playwright option name.
label_re='[c]hat-[0-9]+|[Cc]onducto[r]|work[ _]ite[m]|\bit_[0-9a-f]{8}\b|sess_[0-9a-f]{8}|session_ke[y]|\b[Ww]orker\b|\b[Bb]riefs?\b|\b[Ss]essions?\b'

scan_files() { # $1 item, $2 regex, $3 what
  local f hit
  while IFS= read -r -d '' f; do
    [ -f "$f" ] || continue
    hit=$(grep -I -n -E -m3 -- "$2" "$f" 2>/dev/null || true)
    [ -z "$hit" ] || report "$1" "$3 in $f:"$'\n'"$(printf '%s\n' "$hit" | sed 's/^/    /')"
  done < <(list_files)
}

want 4 && scan_files 4 "$path_re" "private path"
want 5 && scan_files 5 "$label_re" "chat or task label"

if [ "$in_git" = 1 ] && git rev-parse --verify -q HEAD >/dev/null; then
  revs=${range:-HEAD}
  if want 5; then
    msgs=$(git log --format='%h %s%n%b' "$revs" 2>/dev/null | grep -E -n -- "$label_re|$path_re" || true)
    [ -z "$msgs" ] || report 5 "label or private path in a commit message:"$'\n'"$(printf '%s\n' "$msgs" | head -5 | sed 's/^/    /')"
  fi
  if want 8; then
    now=$(date +%s)
    # %h hash, %at author date, %ct commit date (epoch seconds).
    # Fails when: either date is in the future (5 min skew allowed), the commit date is
    # earlier than the author date, or the commit date is more than 1 day after the
    # author date (an old author date carried into a new commit).
    # shortcut: a rebase of old work trips the 1-day rule. Re-author the date or
    # get the owner's OK. Check the push time with the host, not here.
    while read -r h at ct; do
      [ -n "$h" ] || continue
      if [ "$at" -gt $((now + 300)) ] || [ "$ct" -gt $((now + 300)) ]; then
        report 8 "commit $h is dated in the future"
      elif [ "$ct" -lt "$at" ]; then
        report 8 "commit $h: commit date is before author date"
      elif [ $((ct - at)) -gt 86400 ]; then
        report 8 "commit $h: author date is $(((ct - at) / 86400)) day(s) before commit date (backdated?)"
      fi
    done < <(git log --format='%h %at %ct' "$revs" 2>/dev/null || true)
  fi
fi

# Warn only (never fails): an Assisted-by line that is not `<tool>:<model-id>`.
# shortcut: old history will not match, so this is a warning. Make it an item when history is clean.
if [ "$in_git" = 1 ] && git rev-parse --verify -q HEAD >/dev/null; then
  bad=$(git log --format='%h%n%B' "${range:-HEAD}" 2>/dev/null | grep -E -n -- '^Assisted-by:' | grep -v -E -- 'Assisted-by: [^: ]+:[^ ]+' || true)
  [ -z "$bad" ] || echo "WARN trailer: Assisted-by is not <tool>:<model-id> or <tool>:auto:"$'\n'"$(printf '%s\n' "$bad" | head -5 | sed 's/^/    /')"
fi

if [ "$fail" = 0 ]; then echo "publish-gate-check: items $items clean"; fi
exit "$fail"
