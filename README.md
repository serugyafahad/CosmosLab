# CosmosLab
**Explore. Simulate. Understand.**

An offline-first astronomical atlas and teaching lab with a dedicated Kerr ray tracer. Version 0.2 is an experimental build. See [test evidence](TESTING.md) before relying on it.

## Start on Windows

From a checkout in PowerShell, use Python 3.9+ to assemble the standalone file. No package installation is needed for the web build.

```powershell
python build.py
Start-Process .\index.html
```

You can also open a prebuilt copy directly in a recent WebGL 2 browser or serve index.html unchanged on a static host. All scripts, shader code and data are embedded. For a modest integrated GPU start with ☰ → Low. Automatic adjusts point count and internal resolution. Kerr uses its own adaptive controls.

## First flight

* Drag to rotate, use the wheel or pinch to change range. WASD starts flight. Arrows turn. Inspect → Orbit recentres. Surface places the eye just above a body's limb.
* Press / and search for Local Group. Click a marker, or use Inspect to move between scales. Catalogue includes 28 entries, two of which share the original dimensionless Kerr renderer.
* Tour cycles through 13 scenes. Space pauses the local clock, ⇄ changes its direction. Units follow the scene and time resets when travelling. The centre of the encounter is reached at about 125 Myr with the default speed. Use 10× to watch the passage.
* Inspect contains four local bookmark slots. Browser policies for local files can restrict persistence. H hides controls. ☰ includes theme accents, graphics, FPS, fullscreen and PNG export.
* Lab opens 11 calculators. Change inputs to update equations, substitutions and graphs. Galaxy collisions controls encounter speed. Other experiments are independent of scene parameters. Open Models and references for assumptions.
* Kerr ↗ opens the supplied simulation. Use its own controls for spin, tour and infall. Leave fullscreen before using ← CosmosLab. The outer clock is suspended. The inherited clock annotation uses Sagittarius A* even when using the stellar-scale example.

## Scope

The scenes are statistical illustrations. The Solar System uses fixed Kepler ellipses with arbitrary phases. Planet maps, galaxy shapes and stellar locations are synthetic. Never use this atlas for pointing a telescope or predicting events. The expansion model, mass profiles and lifetime estimate are explained in [the model notes](src/models.html). The inherited implementation and limitations are detailed in [AUDIT.md](AUDIT.md).

## Platform builds

Build index.html first. For Windows use .NET 8 and the WebView2 runtime. Distribute the whole publish directory. Launch CosmosLab.exe directly. For Android use JDK 17, Android SDK 35 and Gradle 8.9.

```powershell
dotnet publish platform/windows -c Release -r win-x64 --self-contained true -o dist
gradle -p platform/android assembleDebug
```

The Android debug APK target is under platform/android/build/outputs/apk/debug. The native hosts are source targets awaiting validation. No signed installer or production APK is included.

## Zoom and focus · 0.2

Wheel or pinch over a feature to magnify it. The point under the pointer stays fixed for a stationary scene. Drag to orbit, Shift-drag or use two fingers to pan. Use + and − to zoom about the centre. Press 0 or click the magnification readout to reset the lens without resetting time. Press Space to pause moving features.

The optical range is 0.25× to 64×, extending to 512× in Solar System. To keep a moving planet centred, open Solar System → Inspect → Follow orbit. Tracking overrides pointer anchoring until you select Off or leave the orbit. Planet symbols remain enlarged. The original Kerr controls are unchanged.

## Contributing and security

See [CONTRIBUTING.md](CONTRIBUTING.md) for scientific and simulation contribution standards, and [SECURITY.md](SECURITY.md) for security reporting guidance.

## Licensing and data provenance

There is currently no `LICENSE` file at the repository root. Do not assume that the application source, inherited implementation, shaders, models or catalogue assets are licensed for redistribution or commercial reuse. Review upstream attribution and data provenance, then add an explicit project licence before external source or binary distribution.
