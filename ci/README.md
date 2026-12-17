# Pilot application migration trial

The trial runs only on pushes to `trial/app-services`. Keep GitHub Actions active throughout the trial. Nothing deploys. Legacy pilot catalog entries are test data for this application.

1. Check the matching application workflows in `.github/workflows/app.yml` and `.luxor/workflows/app.yml`. Only runner labels and display names should differ.
2. Compare first attempts on the same push SHA. Include queue time. Count the package and browser jobs on the critical path and the Python and PostgreSQL jobs in parallel. Keep unrelated pilot checks out of application timing.
3. In the package job, check the Node tests and record the digest printed beside SHA256SUMS. The browser job downloads the artifact into a fresh checkout, verifies every file, installs the tarball, and compares the CLI with the built site in Chromium. Require the same manifest digest in all four logs.
4. Compare the identities of Node tests, Python cases, and CLI and browser assertions. A green summary alone cannot establish parity.
5. Compare Django case IDs and outcomes, including skips and expected failures. Require 2,742 passed cases, 38 skips and 3 expected failures at the pinned Django revision. Group runs by PIP_HIT and keep cold and warm samples separate. The database is disposable and accepts local connections only.

For a local Linux rehearsal, use Node 22.14.0 and Python 3.12 in an isolated checkout. Run `npm test`, `bash ci/build.sh`, then `bash ci/check.sh`. The browser job needs an available loopback port 8765. Use the committed lockfile. Do not redistribute the browser binary.

Before cutover, review representative workloads, credentials, runner pricing and required check names with the owner. Roll back the trial by reverting the trial-only workflow additions with approval. Keep production triggers and required checks intact.
