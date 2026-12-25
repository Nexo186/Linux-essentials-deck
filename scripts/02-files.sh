#!/usr/bin/env bash
# Linux Essentials — creating, copying, moving, and safely removing files.
set -euo pipefail

DEMO_DIR="${1:-$HOME/linux-essentials-demo/files}"
# Safety guard: only ever work inside the demo sandbox.
case "$DEMO_DIR" in
  *linux-essentials-demo*) ;;
  *) echo "Refusing to run outside the demo sandbox: $DEMO_DIR" >&2; exit 1 ;;
esac

mkdir -p "$DEMO_DIR"/{src,backup}
cd "$DEMO_DIR"
printf 'server started\nERROR: disk almost full\nshutdown complete\n' > src/app.log

echo "== Copy a file and a whole directory =="
cp src/app.log backup/app.log.bak
cp -r src backup/src-copy

echo "== Move/rename =="
mv backup/app.log.bak backup/app-YYYY-MM-DD.log

echo "== Read a file: cat, head, tail =="
cat src/app.log
echo "-- first line:"; head -n 1 src/app.log
echo "-- last line:";  tail -n 1 src/app.log

echo "== Remove safely (interactive-flag habit: rm -i) =="
rm -i backup/app-YYYY-MM-DD.log || true
find . -type f | sort
echo "Done. Cleanup when finished: rm -rf $DEMO_DIR"
