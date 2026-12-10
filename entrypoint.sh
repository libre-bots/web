#!/bin/sh
# The release workflow checks every published image with `docker run <image> version`.
if [ "$1" = "version" ]; then
  echo "$APP_VERSION"
  exit 0
fi
exec "$@"
