#!/usr/bin/env bash
# ci-watch.sh: the standing CI watcher (pr-flow rule 3b). Read-only: it never re-runs, cancels or merges.
#   bash scripts/ci-watch.sh <pr> [<pr> ...] [--interval 20] [--max 90]
# Prints one line per finished check (`PR 12  lint  pass`) as each finishes, then a summary line, and exits when
# every check of every named PR has finished. Run it in the background and read its output file afterwards.
# Exit: 0 all checks passed, 1 at least one failed or was cancelled, 2 usage or no gh, 3 gave up with checks pending.
# --interval seconds between looks (default 20); --max number of looks before giving up (default 90 = 30 minutes).
set -u
prs=(); interval=20; max=90
while [ $# -gt 0 ]; do
  case "$1" in
    --interval) interval="${2:-}"; shift 2 || { echo "ci-watch: --interval needs a value" >&2; exit 2; } ;;
    --max) max="${2:-}"; shift 2 || { echo "ci-watch: --max needs a value" >&2; exit 2; } ;;
    -h|--help) sed -n '2,9p' "$0"; exit 0 ;;
    ''|*[!0-9]*) echo "ci-watch: unexpected argument '$1' (PR numbers only)" >&2; exit 2 ;;
    *) prs+=("$1"); shift ;;
  esac
done
[ ${#prs[@]} -gt 0 ] || { echo "usage: ci-watch.sh <pr> [<pr> ...]" >&2; exit 2; }
command -v gh >/dev/null 2>&1 || { echo "ci-watch: gh CLI not found" >&2; exit 2; }
seen=""; failed=0; looks=0
while :; do
  pending=0
  for pr in "${prs[@]}"; do
    # gh pr checks prints: name<TAB>state<TAB>elapsed<TAB>link (state: pass, fail, pending, skipping, cancel)
    out=$(gh pr checks "$pr" 2>/dev/null) || true
    [ -n "$out" ] || { pending=$((pending + 1)); continue; }
    while IFS=$'\t' read -r name state _rest; do
      [ -n "$name" ] || continue
      case "$state" in
        pass|skipping) key="$pr|$name"; case "$seen" in *"|$key|"*) ;; *) seen="$seen|$key|"; echo "PR $pr  $name  $state" ;; esac ;;
        fail|cancel) key="$pr|$name"; case "$seen" in *"|$key|"*) ;; *) seen="$seen|$key|"; echo "PR $pr  $name  $state"; failed=1 ;; esac ;;
        *) pending=$((pending + 1)) ;;
      esac
    done <<< "$out"
  done
  if [ "$pending" -eq 0 ]; then
    [ "$failed" -eq 0 ] && { echo "ci-watch: all checks finished, none failed"; exit 0; }
    echo "ci-watch: all checks finished, at least one failed: start the CI loop (pr-flow 3a)"; exit 1
  fi
  looks=$((looks + 1))
  [ "$looks" -lt "$max" ] || { echo "ci-watch: gave up with $pending check(s) still pending: restart the watcher"; exit 3; }
  sleep "$interval"
done
