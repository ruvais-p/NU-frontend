#!/usr/bin/env bash
# Give each dev server its own process group so its workers exit with it.
set -m
servers=()
cleanup() {
  for pid in "${servers[@]}"; do
    kill -- "-$pid" 2>/dev/null || true
  done
}
trap cleanup EXIT
trap 'exit 130' INT
trap 'exit 143' TERM

npm run dev:landing &
servers+=("$!")
npm run dev -w web -- --port 3000 &
servers+=("$!")
wait -n
