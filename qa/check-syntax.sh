#!/bin/bash
# Syntax gate for index.html's inline module.
#
# `node --check foo.js` parses as a CommonJS SCRIPT, and a script-goal parse
# silently ACCEPTED a broken string that the browser rejected outright
# ("Unexpected identifier 's'"), so a dead build shipped with a green check.
# The browser parses this as a MODULE: strict mode, module goal. The .mjs
# extension is what makes node parse it the same way. Never drop it.
set -e
cd "$(dirname "$0")/.."
OUT="${TMPDIR:-/tmp}/bbw-module-check.mjs"
python3 - "$OUT" <<'PY'
import sys
s = open('index.html', encoding='utf-8').read()
a = s.index('<script type="module">') + len('<script type="module">')
b = s.rindex('</script>')
open(sys.argv[1], 'w', encoding='utf-8').write(s[a:b])
PY
node --check "$OUT"
echo "module parses clean (module goal)"
