#!/usr/bin/env bash
# Linux Essentials — searching: grep inside files, find by name.
set -euo pipefail

DEMO_DIR="${1:-$HOME/linux-essentials-demo/search}"
mkdir -p "$DEMO_DIR"/logs
printf 'INFO startup\nERROR disk full\nINFO retry\nERROR disk full\nWARN latency\n' > "$DEMO_DIR/logs/app.log"
printf 'key=value\n' > "$DEMO_DIR/settings.conf"
cd "$DEMO_DIR"

echo "== grep: lines containing ERROR =="
grep ERROR logs/app.log

echo "== grep with line numbers (-n) and count (-c) =="
grep -n ERROR logs/app.log
grep -c ERROR logs/app.log

echo "== find: files named settings.conf =="
find . -type f -name "settings.conf"

echo "== find: everything under logs/ =="
find ./logs -type f

echo "Done. You practiced: grep, grep -n, grep -c, find -name, find -type f."
