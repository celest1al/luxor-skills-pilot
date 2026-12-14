# Copy one workflow

Run this block from the repository root. Replace `test.yml` with the selected filename. The converter writes to a temporary directory.

```sh
(
  set -eu
  file=test.yml
  tmp=$(mktemp -d)
  mkdir -p "$tmp/.github/workflows"
  cp ".github/workflows/$file" "$tmp/.github/workflows/"
  help=$(luxor ci migrate --help)
  set -- --dir "$tmp"
  case "$help" in
    *--no-enable*) set -- "$@" --no-enable ;;
  esac
  luxor ci migrate "$@"
  test -f "$tmp/.luxor/workflows/$file"
  echo "Review $tmp/.luxor/workflows/$file"
)
```

If no file was generated, report why and stop.

1. Review the generated file. Keep only the test and its safe dependencies. Restrict it to the trial branch and the same event as the original. Use read-only permissions. Exclude OIDC, secret imports, publishing, deployment and writes to shared caches or databases.
2. Match commands, filters, runtime versions, services and dependencies. Isolate artifacts. Give the check a distinct name if needed to avoid a required-check collision.
3. Copy the reviewed file to `.luxor/workflows/` on the trial branch. If the repository already uses `.tenki/workflows/`, use that directory instead. Never overwrite a file or use `--force`.
4. Show the new file and list any differences from the original. Clean up the temporary directory you created.
