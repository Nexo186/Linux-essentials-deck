#!/usr/bin/env bash
# Linux Essentials — navigation basics: pwd, ls, cd (absolute vs relative).
set -euo pipefail

DEMO_DIR="${1:-$HOME/linux-essentials-demo/navigation}"
mkdir -p "$DEMO_DIR"/{Documents,logs}
touch "$DEMO_DIR"/logs/app.log "$DEMO_DIR"/Documents/notes.txt

echo "== Where am I? =="
pwd
echo "== Absolute path =="
cd "$DEMO_DIR" && pwd
echo "== Relative path up and into logs/ =="
cd ../logs && pwd && ls -l
echo "== Hidden files (ls -a) =="
cd "$DEMO_DIR" && touch .secret && ls -a
rm -f .secret
echo "Done. You practiced: pwd, cd (absolute/relative), ls, ls -a, ls -l."
