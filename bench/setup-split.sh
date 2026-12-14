#!/usr/bin/env bash
set -euo pipefail
curl -fsSL https://luxor.ai/install.sh -o /tmp/install-luxor.sh
echo '898a14c91ac1ca66fabc760d803b9e3fb0c4cc6ac8407f05a14cea912be0f3a3  /tmp/install-luxor.sh' | sha256sum -c -
LUXOR_INSTALL_DIR="$PWD/.tools" bash /tmp/install-luxor.sh --version 2.27.1
.tools/luxor test split --help >/dev/null
cd bench/python
python3 -m venv .venv
.venv/bin/python -m pip install --disable-pip-version-check --no-cache-dir -r requirements.txt
