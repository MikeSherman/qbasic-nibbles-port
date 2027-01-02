#!/usr/bin/env bash
# Runs the probe program in real QBasic under DOSBox-X and checks the marker it writes.
# Usage: run-probe.sh WORKDIR [REPO]   (inside the oracle image; WORKDIR holds QBASIC.EXE and is writable)
# It prints the marker line only, never the bytes of a Microsoft file (ADR 0018).
set -euo pipefail
work=${1:?usage: run-probe.sh WORKDIR [REPO]}
repo=${2:-$(cd "$(dirname "$0")/.." && pwd)}
[ -f "$work/QBASIC.EXE" ] || { echo "run-probe: $work/QBASIC.EXE is missing" >&2; exit 1; }

cp "$repo/oracle/probe/hello.bas.txt" "$work/HELLO.BAS"
rm -f "$work/OUT.TXT"
conf=$(mktemp)
{
  cat "$repo/docs/dos/dosbox-x.nibbles.conf"
  printf '\n[autoexec]\n@echo off\nmount c %s\nc:\nqbasic /run HELLO.BAS\nexit\n' "$work"
} >"$conf"

xvfb-run -a dosbox-x -conf "$conf" -set "midi mididevice=none" -fastlaunch -nolog -exit -time-limit 60 >/dev/null 2>&1 || true
rm -f "$conf" "$work/HELLO.BAS"

if tr -d '\r' <"$work/OUT.TXT" 2>/dev/null | grep -qE '^ORACLE-PROBE-OK 42 *$'; then
  echo "oracle probe: marker ORACLE-PROBE-OK 42 found"
else
  echo "oracle probe: marker ORACLE-PROBE-OK 42 not found" >&2
  exit 1
fi
