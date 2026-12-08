#!/bin/sh
# Fails on root-absolute links in the content pages (404.html is exempt) or on any secret-looking key in the repo.
cd "$(dirname "$0")/.." || exit 1
fail=0
for f in index.html catering.html community.html ask.html privacy.html terms.html app.js ask.js; do
  if grep -nE '(href|src)="/[^/]' "$f" | grep -v 'href="//'; then echo "FAIL root-absolute link in $f"; fail=1; fi
done
if grep -rnEi 'service_role|sb_secret_|SUPABASE_DB_URL|RESEND_API_KEY=|eyJhbGciOi[A-Za-z0-9_-]{20,}' --include='*.html' --include='*.js' --include='*.json' --include='*.yml' . ; then echo "FAIL secret-looking string"; fail=1; fi
[ $fail = 0 ] && echo "PASS path and secret checks"
exit $fail
