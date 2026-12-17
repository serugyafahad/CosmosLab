# Architecture

The original WebGL 2 renderer dictated browser-native GLSL ES 3.00 and JavaScript. A tiny Python build concatenates source in dependency order and embeds the audited HTML as Base64. This avoids module fetch restrictions on file URLs, network dependencies, server processes and large runtime libraries. Native WebViews consume the identical document.

| Module under src | Responsibility |
| --- | --- |
| physics.js | Pure SI and astronomical functions, explicitly converted at call sites |
| catalogue.js | Rounded data, scene units in ly and labels |
| camera.js | Double precision orbit target, local basis, hierarchy and projection |
| generate.js | Deterministic typed arrays with nine floats per point |
| assets.js | Worker transfer with synchronous fallback, level budgets and Kerr lifecycle |
| render.js | WebGL2 point pass, framebuffer, procedural ray-sphere surfaces, tone mapping and short bloom filter |
| markers.js | Canvas orbital paths, projected labels and hit tests |
| lab.js, models.html | MathML, SVG, assumptions and citations |
| main.js, page.html, style.css | Input, timing, diagnostics and responsive controls |
| kerr.html | Unmodified specialized simulation |

Scene changes fade through a local origin reset. No universe-sized floating-point vector enters a shader. Each scene has its own normalized space and timescale. This permits a wide scale range, but does not yet provide a single continuous trajectory between frames. Flight within one scene can lose precision at extreme offsets.

Low through Ultra allocate 22k, 48k, 90k or 160k points before per-scene caps and distance thinning. Maximum particle storage is 5.76 MB per array. Point clipping rejects off-screen centres with a guard band. One texture and framebuffer are reused on resize. HDR uses RGBA16F with float color support, otherwise RGBA8. Automatic steps down after two slow intervals and up after four fast ones. FPS is animation-frame throughput including scheduling overhead. Worker replacement terminates the old worker and revokes its URL. Kerr loads on demand inside a same-origin frame from trusted embedded source. Returning requests context loss and removes the frame. Avoid embedding untrusted HTML.

The platform directory contains thin WebView2 and Android WebView shells. No local service or native JavaScript bridge is required. Validate WebView support and downloads independently on each platform.

### Optical projection
A camera stores [magnification, horizontal centre, vertical centre] in normalized focal-plane coordinates. Projected slope s maps to m(s−c). For gesture points a and b, c′ = c + a/m − b/m′. Interpolating m and mc together preserves the anchor throughout a wheel transition. The point vertex shader and CPU marker projection use the same transform. The composite shader inverts it before tracing rays. Zoom never moves the physical observer. A tracked orbit updates the target from the same time sample used for its symbol.

Close galaxy views draw up to four additional instances per point on Low and eight on other presets. The extra instances reuse the original buffer. Procedural neighbours and texture octaves are illustrative and have no catalogue identity.
