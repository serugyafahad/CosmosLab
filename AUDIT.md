# Baseline inspection
Input Kerr Black Hole (Copy).html, 122939 bytes. SHA-256 fdf7c3a255215653cbf3513dfc93ebac90a2b6dc3cce1b4cc7cf268e0873ce4e. Preserve verbatim in src/kerr.html.

* 1–253: viewport, CSS, mobile sheet, readouts, keys, captions and canvas. The page owns global input and IDs.
* 254–359: WebGL2 feature and framebuffer probes, parallel compilation, procedural gas map and cubemap. Desktop gas width up to 4096. No external runtime imports.
* 360–759: photon Hamiltonian in Kerr–Schild charts, coarse sky grid and full ray path, disk crossings, ring shear, dust, Doppler and gravitational frequency shift, temperature lookup and lensed star field. Finite integration and procedural emissivity limit accuracy.
* 760–856: temporal reconstruction, bloom pyramid, AgX, targets and shader checks.
* 857–985: metric, observer tetrad, geodesic stepping, Planck/CIE approximation, bakes and resize. Geometric units with M=1.
* 986–1205: camera easing, render passes and adaptive scale via optional GPU timer or frame spacing.
* 1206–1434: readouts, free fall, shots, CPU ray labels, pointer/keyboard input, context loss and boot. Autoplay respects reduced motion.

Integration boundary is a disposable srcdoc frame. Suspend outer rendering, preserve its state, and destroy frame on exit. Keep separate clocks. Risks include two resident GL contexts, expensive first bake, unavailable float targets and driver-dependent shader limits. Hash checks protect source fidelity but do not validate GR. No explicit redistribution licence identified in input. Retain original comments and attribution.
