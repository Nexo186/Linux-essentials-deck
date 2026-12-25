#!/usr/bin/env bash
# Linux Essentials — environment check.
# Run this first, inside a Linux VM or WSL2 (not on a Windows/macOS host shell).
set -euo pipefail

echo "== Environment check =="
echo "System : $(uname -s)"
echo "Kernel : $(uname -r)"
echo "User   : $(whoami)"
echo "Home   : $HOME"
echo "Shell  : $SHELL"

case "$(uname -s)" in
  Linux*)
    if grep -qi microsoft /proc/version 2>/dev/null; then
      echo "Detected: WSL — good, this is a safe place to run the scripts."
    else
      echo "Detected: Linux (VM/native) — good, this is a safe place to run the scripts."
    fi
    ;;
  *)
    echo "WARNING: this does not look like Linux. Run these scripts in a Linux VM or WSL2 instead." >&2
    exit 1
    ;;
esac

echo "OK: ready. Next: chmod +x scripts/*.sh && ./scripts/01-navigation.sh"
