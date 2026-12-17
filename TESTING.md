# Test evidence · 2026-12-17

## Executed in the Linux workspace

| Check | Result |
| --- | --- |
| python build.py | Standalone assembled, original SHA-256 verified |
| node tests/core.cjs | Passed syntax, embedded bytes, static resource scan, known solar values, eccentric anomaly residuals, expansion, rotation, 11 calculator ranges, deterministic generation across 28 entries, scale and camera checks |
| node tests/runtime.cjs | Passed startup and switching across 26 non-Kerr entries with DOM and GL test doubles, synchronous generation fallback and lab selection |
| python tests/mesa.py | Mesa llvmpipe LLVM 19.1.7 linked two explorer programs and eight Kerr programs each in high and fallback configurations |
| python tests/bench.py | GLES 3 render and pixel range checks passed for disk, Earth analogue and nebula |
| XML and YAML structure | Both native manifests/project XML parsed, three workflow jobs found |

The bench uses surfaceless EGL, a 960 × 600 half-float target, 22,000 points per scene, one warmup and 12 synchronized draw pairs. One run gave 53.1 disk, 90.8 planet and 19.4 nebula frames/s. This small CPU software-renderer sample excludes DOM, overlays, camera updates, upload, generation and Kerr rendering. It varies between runs and cannot predict Intel or Android performance.

## Pending verification

The local Chromium launcher was missing its executable. The separate cloud browser could not reach the local server. No GitHub Actions run was visible during the check. Browser, worker, WebGL driver and mobile UI behavior remain unverified. Run the offline browser suite after building with these commands.

```powershell
python -m pip install playwright
python -m playwright install chromium
python tests/browser.py
```

The browser test requests software WebGL, blocks network access, switches quality, exercises search, flight and the lab, checks mobile bounds, waits for Kerr shader startup and verifies iframe removal. It does not measure long-term memory use. Native builds need toolchains absent from this workspace.

## Device acceptance

1. Windows i5-7300U, 8 GB. Open offline, record graphics driver, resolution and browser. Warm up, then measure each scene at Low for 60 s. Target 30 FPS. Report median and 1% low separately.
2. Toggle Kerr ten times. Check lensing, spin, tour, infall, return state and GPU memory trend. Verify no accumulating frames, workers or contexts.
3. Install Windows publish output on a clean machine with WebView2. Confirm no server prompt. Test fullscreen and PNG.
4. Install Android debug build on a WebGL 2 phone. Test airplane mode, touch, rotation, system bars, bookmarks, suspend/resume and back navigation. Native downloads and fullscreen may require additional host handling.

## Zoom regression · 0.2

Linux Node test doubles exercised 180 off-axis animation frames with a 10⁻⁷ CSS pixel assertion tolerance, wheel direction changes, pinch centroid translation, release without rotation, and 512× Earth tracking in both time directions. The tolerance applies to double precision projection math only. Mesa llvmpipe linked all 18 shader variants and rendered off-centre disk and body samples at 8× and 64×. Chromium is still missing locally. Real touch hardware, trackpad event delivery and GPU performance at high magnification need device verification.
