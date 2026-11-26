#!/usr/bin/env bash
# Lets connected phones reach this computer's servers at 127.0.0.1 (API: 8000, Vite: 5173).
# Forwarding is lost when the cable moves or adb restarts, so dev.sh runs this with --watch.

ADB="${ANDROID_HOME:-$HOME/Library/Android/sdk}/platform-tools/adb"
PORTS="8000 5173"

if [ ! -x "$ADB" ]; then
  echo "android-ports: adb not found, so phones can't connect (see server/README.md)." >&2
  # Not a reason to stop dev.sh: the browser still works.
  [ "$1" = "--watch" ] || exit 1
  while true; do sleep 3600; done
fi

forward() {
  local found=1 serial state port
  while read -r serial state; do
    [ "$state" = "device" ] || continue
    found=0
    for port in $PORTS; do
      "$ADB" -s "$serial" reverse "tcp:$port" "tcp:$port" </dev/null >/dev/null 2>&1 || found=1
    done
  done < <("$ADB" devices 2>/dev/null | tail -n +2)
  return $found
}

if [ "$1" = "--watch" ]; then
  while true; do
    forward
    sleep 3
  done
fi

forward || { echo "android-ports: no connected phone with USB debugging allowed." >&2; exit 1; }
echo "Phone connected to ports $PORTS."
