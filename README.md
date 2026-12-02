# pulpweaver4-safari

Runs [pulpweaver4](https://gitlab.com/inkylabs/pulpweaver4)'s width tests
(`tests/widths`) in real Safari on GitHub's macOS runners. Safari shapes text
with Core Text and runs only on macOS; the WebKit that runs on Linux (WPE,
WebKitGTK, Playwright's `webkit`) shapes with HarfBuzz, so it can't stand in
([#72](https://gitlab.com/inkylabs/pulpweaver4/-/work_items/72)).

pulpweaver4 lives on GitLab; this repository holds only the workflow, so
nothing is mirrored and no token is stored. The workflow clones pulpweaver4
over HTTPS, builds its generated files on Linux with Bazel, and runs Vitest
in Safari over safaridriver on macOS. It runs weekly against `master`, and
on demand:

```sh
gh workflow run safari.yml -R cco3/pulpweaver4-safari                      # master
gh workflow run safari.yml -R cco3/pulpweaver4-safari -f ref=<sha|branch> \
  -f repository=https://gitlab.com/inkylabs/forks/pulpweaver4.git          # a merge request's branch
gh run watch -R cco3/pulpweaver4-safari
```

The run's summary gives the Safari and macOS versions and, for each failing
case, how far its width is from the engine's measurer. Each test's
result and messages are kept as an artifact (`safari.jsonl`).

- `.github/workflows/safari.yml`: the workflow.
- `vitest.safari.config.ts`: the `safari` project, copied into the
  pulpweaver4 checkout; it repeats what pulpweaver4's `vitest.config.ts`
  gives its `webkit` project, with the WebdriverIO provider.
- `scripts/summary.mjs`: the run's Markdown summary, from what the config's
  reporter writes (Safari's stack strings leave assertion messages out, so
  Vitest's own JSON report has no drifts).

Free macOS minutes depend on this repository staying public.
