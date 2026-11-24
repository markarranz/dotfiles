#!/usr/bin/env bash
set -euo pipefail

script_dir="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
shortcut="$script_dir/../../private_dot_config/skhd/executable_play-dad-joke.sh"
test_dir="$(mktemp -d)"
trap 'rm -rf "$test_dir"' EXIT

curl() {
  printf '%s' "$TEST_JOKE"
  return "${TEST_FETCH_STATUS:-0}"
}
security() { return 1; }
say() { return "${TEST_PLAYBACK_STATUS:-0}"; }
export -f curl security say
export XDG_STATE_HOME="$test_dir/state"
export ELEVENLABS_API_KEY=
export TEST_JOKE=$'A joke?\r\nThe punchline.'

log="$XDG_STATE_HOME/skhd/dad-jokes.log"
bash "$shortcut"
if TEST_PLAYBACK_STATUS=1 bash "$shortcut" 2>/dev/null; then
  exit 1
fi
if TEST_JOKE='' bash "$shortcut" 2>/dev/null; then
  exit 1
fi
if TEST_FETCH_STATUS=22 bash "$shortcut" 2>/dev/null; then
  exit 1
fi
[ "$(wc -l < "$log" | tr -d ' ')" = 2 ]
[ "$(grep -c $'Z\tA joke?  The punchline.$' "$log")" = 2 ]

XDG_STATE_HOME="$log" bash "$shortcut" 2>/dev/null
printf 'dad joke log fixtures passed\n'
