#!/bin/sh
# Run by the nginx image before nginx starts: keep the admin login service running in the background.
(while true; do node /opt/admin-auth/server.mjs; sleep 2; done) &
