#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
export OPENBLAS_NUM_THREADS=1
python src/extract.py
python src/vectors.py
python src/catalog.py
python src/assemble.py
python src/passages.py
python src/pages.py
python src/export.py pdf epub
if [ -x work/esbuild-win/node_modules/.bin/esbuild ]; then
  ESB="work/esbuild-win/node_modules/.bin/esbuild"
else
  ESB="node_modules/.bin/esbuild"
fi
"$ESB" src/app.js --bundle --target=es2020 --external:./ai/answer.js --format=esm --outfile=site/app.js
python src/assets.py
python work/check5.py
python work/check_text.py
