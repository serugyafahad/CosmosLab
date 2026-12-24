# Contributing to CosmosLab

CosmosLab is an experimental astronomical atlas and interactive simulation lab. Its scenes are educational visualizations, not observational or navigation instruments.

## Build and test

The web build is assembled with Python and tested with Node-based suites:

```powershell
python build.py
node tests/core.cjs
node tests/runtime.cjs
```

Additional Mesa/WebGL checks and browser tests are described in [TESTING.md](TESTING.md). Browser testing requires Playwright and a locally installed Chromium browser. Native Windows and Android targets require their respective toolchains; a successful web build does not establish native-host readiness.

## Scientific and simulation standards

- Keep physical assumptions, units, reference frames and approximations visible.
- Separate illustrative/synthetic catalogue data from measured astronomical data.
- Add deterministic tests for coordinate transforms, orbital values, camera behavior and numerical integration.
- For ray tracing and rendering changes, check both high-quality and fallback shader paths.
- Avoid performance claims without recording hardware, driver, scene, resolution, warm-up and measurement duration.
- Do not imply that the atlas predicts real events or can be used for telescope pointing.
- Preserve offline behavior and verify that required assets are embedded or locally available.

## Pull request checklist

- [ ] Relevant core and runtime tests pass.
- [ ] New numerical behavior has reference values or invariants.
- [ ] Visual changes are checked in a WebGL 2 browser.
- [ ] Mobile layout and touch interactions are considered.
- [ ] Performance measurements include their test environment and limitations.
- [ ] Documentation distinguishes implemented, experimental and pending native functionality.

Small, reviewable changes make it easier to isolate regressions in rendering and simulation.
