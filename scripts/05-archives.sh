#!/usr/bin/env bash
# Linux Essentials — archives and compression with tar.
set -euo pipefail

DEMO_DIR="${1:-$HOME/linux-essentials-demo/archives}"
mkdir -p "$DEMO_DIR/company-project/src"
cd "$DEMO_DIR"
printf 'hello from the archive demo\n' > company-project/src/main.txt

echo "== Create an uncompressed tar =="
tar -cf project.tar company-project/

echo "== Create a gzipped tar =="
tar -czf project.tar.gz company-project/

echo "== List contents without extracting (-t) =="
tar -tzf project.tar.gz

mkdir -p extracted
echo "== Extract into extracted/ (-xvf gz) =="
tar -xzf project.tar.gz -C extracted
find extracted -type f -exec cat {} \;

echo "Done. You practiced: tar -cf, tar -czf, tar -tzf, tar -xzf."
echo "Cleanup when finished: rm -rf $DEMO_DIR"
