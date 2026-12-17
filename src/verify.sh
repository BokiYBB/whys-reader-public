#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
export OPENBLAS_NUM_THREADS=1
url="${1:?请指定以斜杠结尾的已启动站点地址}"
[[ "$url" == */ ]] || { echo '站点地址必须以斜杠结尾' >&2; exit 2; }
mkdir -p output/playwright
python work/check5.py
python work/check_text.py
python work/check_licenses.py
python work/check_sources.py
python Launcher/build.py check
log="output/playwright/accept24.log"
python -u work/test24.py "$url" | tee "$log"
if grep -Eq '^(FAIL|ERROR)' "$log"; then exit 1; fi
scope="output/playwright/accept_scope.log"
python -u work/test_scope.py "$url" | tee "$scope"
if grep -Eq '^(FAIL|ERROR)' "$scope"; then exit 1; fi

ai="output/playwright/accept_ai.log"
python -u work/test_ai.py "$url" | tee "$ai"
if grep -Eq '^(FAIL|ERROR)' "$ai"; then exit 1; fi
privacy="output/playwright/accept_privacy.log"
python -u work/test_privacy.py "$url" | tee "$privacy"
if grep -Eq '^(FAIL|ERROR)' "$privacy"; then exit 1; fi
backup="output/playwright/accept_backup.log"
python -u work/test_backup.py "$url" | tee "$backup"
if grep -Eq '^(FAIL|ERROR)' "$backup"; then exit 1; fi
licenses="output/playwright/accept_licenses.log"
python -u work/test_licenses.py | tee "$licenses"
if grep -Eq '^(FAIL|ERROR)' "$licenses"; then exit 1; fi
sources="output/playwright/accept_sources.log"
python -u work/test_sources.py "$url" | tee "$sources"
if grep -Eq '^(FAIL|ERROR)' "$sources"; then exit 1; fi
serve="output/playwright/accept_serve.log"
python -u work/test_serve.py | tee "$serve"
if grep -Eq '^(FAIL|ERROR)' "$serve"; then exit 1; fi
