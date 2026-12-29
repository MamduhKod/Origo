#!/bin/sh
set -eu
cd "$(dirname "$0")"
if [ "${1:-}" != --ui ]; then
  blood build --target wasm32-unknown-unknown --emit cdylib -o engine.wasm
fi
python3 - <<'PY'
from pathlib import Path
import base64
Path('ORIGO.html').write_text(Path('index.template.html').read_text().replace('__STYLE__',Path('style.css').read_text()+chr(10)+Path('atlas.css').read_text()).replace('__CLIENT__',chr(10).join(Path(f).read_text() for f in ['game.js','planet.js','envoys.js','atlas.js','map.js','state.js','society.js','authority.js','craft.js','workshop.js','leadership.js','views.js','rules.js','accounts.js','reports.js','commerce.js','clock.js','groups.js','signals.js'])).replace('__WASM_BASE64__',base64.b64encode(Path('engine.wasm').read_bytes()).decode()))
PY
