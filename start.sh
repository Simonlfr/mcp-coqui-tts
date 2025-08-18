#!/bin/sh
MODE=${MODE:-stub}

if [ "$MODE" = "stub" ]; then
    echo "Starting in stub mode (no TTS installation)" >&2
    exec node index-stub.js
else
    echo "Starting in local mode (checking for TTS)" >&2
    exec node index.js
fi