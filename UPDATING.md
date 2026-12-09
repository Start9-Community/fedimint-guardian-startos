# Updating the upstream version

The `fedimintd` image is built locally from `Dockerfile`, which extends the upstream `fedimint/fedimintd` Docker Hub image. That image is published from [`fedimint/fedimint`](https://github.com/fedimint/fedimint), which also serves the built-in Guardian Dashboard UI — there is no separate UI image to pin.

## Determining the upstream version

- **fedimint/fedimint** ([github.com/fedimint/fedimint](https://github.com/fedimint/fedimint)) — list upstream tags rather than relying on GitHub's Latest badge:

  ```sh
  gh api 'repos/fedimint/fedimint/tags?per_page=100' --paginate --jq '.[].name'
  ```

  Choose the newest stable release on the package's release line, skipping alpha, beta, and release-candidate tags. Cross-check that the matching tag exists on Docker Hub at [`fedimint/fedimintd`](https://hub.docker.com/r/fedimint/fedimintd):

  ```
  curl -fsSL "https://hub.docker.com/v2/repositories/fedimint/fedimintd/tags?page_size=20&ordering=last_updated" | jq -r '.results[].name'
  ```

  Pin lives in `Dockerfile` as `FROM fedimint/fedimintd:v<version>`.

## Applying the bump

- **`Dockerfile`** — bump the `FROM fedimint/fedimintd:v<version>` line to the new upstream tag.

## Guardian setup compatibility

New federation setup requires matching upstream `major.minor` versions and the same vendor suffix, or no suffix on either build. Patch versions and StartOS wrapper revisions are not compared. Verify `DkgVersion::compatibility_version` on upstream bumps. Do not bypass the check.
