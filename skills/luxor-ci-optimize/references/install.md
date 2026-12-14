# Install the CLI in a Linux job

If `luxor test split --help` already works, skip installation. Otherwise add this step after checkout and before splitting or forking. For a matrix, run it on each worker.

```yaml
- name: Install Luxor CLI
  shell: bash
  run: |
    set -euo pipefail
    dir=$(mktemp -d)
    curl -fsSL https://luxor.ai/install.sh -o "$dir/install.sh"
    echo "898a14c91ac1ca66fabc760d803b9e3fb0c4cc6ac8407f05a14cea912be0f3a3  $dir/install.sh" | sha256sum -c -
    LUXOR_INSTALL_DIR="$dir/bin" bash "$dir/install.sh" --version 2.27.1
    "$dir/bin/luxor" test split --help
    echo "$dir/bin" >> "$GITHUB_PATH"
```

The hash pins the reviewed installer. The installer verifies the release checksum. If either check fails, stop and report it. Never bypass verification.
