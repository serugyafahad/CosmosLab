# Upgrade roadmap

Checked boxes record implemented source. See TESTING.md for execution status.

- [x] P0 · Audit and preserve Kerr, pin hash and isolate its input and clock.
- [x] P0 · Render seeded 3D disks, project markers and add searchable scale changes.
- [x] P1 · Add orbital and cosmology models, encounter visualization and lab.
- [x] P1 · Supply Windows and Android hosts and CI build definitions.
- [ ] P0 · Run browser tests and test real Intel HD 620 and Android WebGL2 startup. Capture 60-second Low frame percentiles and memory after ten Kerr round trips.
- [ ] P1 · Replace scene fades with nested spatial cells, continuous camera rebasing, cross-scale tracking and streaming LOD. Test sub-kilometre offsets against high-precision references.
- [ ] P1 · Add dated astrometry, position uncertainties, satellites and three-dimensional orbital elements. Compare positions to JPL Horizons at known epochs.
- [ ] P1 · Add a leapfrog many-body solver, restricted tidal interactions and stellar evolution tracks. Check energy drift and compare against reference tracks.
- [ ] P2 · Upgrade emission sprites to ray-marched gas, model dust absorption and atmospheric optical depth, and compute eclipse geometry from ephemerides.
- [ ] P2 · Validate accessibility, native file exports, display cutouts, installer, signing and upgrade paths on physical devices.
