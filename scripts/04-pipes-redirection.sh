#!/usr/bin/env bash
# Linux Essentials — redirection (> >> <) and pipes (|).
set -euo pipefail

DEMO_DIR="${1:-$HOME/linux-essentials-demo/pipes}"
mkdir -p "$DEMO_DIR/reports"
cd "$DEMO_DIR"
printf 'INFO startup\nERROR disk full\nINFO retry\nERROR timeout\nERROR disk full\n' > app.log

echo "== Output redirection: > overwrites, >> appends =="
echo "SYSTEM REPORT" > reports/system-report.txt
whoami >> reports/system-report.txt
date >> reports/system-report.txt
cat reports/system-report.txt

echo "== Input redirection: feed a file to a command =="
wc -l < app.log

echo "== Pipe: count each ERROR line, most frequent first =="
grep ERROR app.log | sort | uniq -c | sort -nr

echo "== Pipe into a file =="
grep ERROR app.log | sort | uniq -c | sort -nr > reports/error-report.txt
cat reports/error-report.txt

echo "== Chaining: && only on success, || on failure =="
mkdir -p release && cd release && pwd
cd "$DEMO_DIR"
cd ~/no-such-dir 2>/dev/null || echo "missing (expected): the || branch ran"

echo "Done. You practiced: >, >>, <, |, &&, ||."
