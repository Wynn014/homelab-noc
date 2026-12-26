#!/bin/sh
set -eu

node /opt/homelab-noc/probe-server.mjs &
exec nginx -g 'daemon off;'
