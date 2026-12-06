# Collision update

The shared engine now sweeps the player's movement against local-space solid
bounds instead of resolving only end-of-frame overlaps against world-aligned
boxes. This addresses corner misses at normal substep speeds, thin obstacles,
rotated decks, and camera or grapples falsely hitting empty corners. The engine
carries riders with the solid they actually stand on and tests the actual
polygon of island tops, from the player's height. Shallow stair or pier lips
allow a bounded step-up. Houses authored with the common builder have pitched
roof collision proxies. Existing deliberately passable decoration is unchanged.

Slingshot uses its own swept wall and ceiling response, keeps its impact damage,
and checks island and pitched-roof landings separately. Chain Reaction now
tests incoming speed near the actual wall contact instead of counting a
checkpoint displacement as impact. Loose Cannon checks the actual island top
and checks the throw segment against relay targets. Skyball's bleacher hitboxes
match the visible individual treads.

## Tested
- All 20 builds: Chromium/WebGL boot, walking, pause and resume, no network
  requests and no browser errors.
- All 19 shared-engine games: 836 rays against enabled authored colliders,
  with an isolated player landing and disabled-collider check in each game.
- Focused regressions: a thin wall and a grazed corner, empty space alongside a
  rotated wall, deck underside, layered island landing, moving and disappearing
  deck, Anchorless pier entry, and Slingshot wall, ceiling and roof contacts.
- Chromium gameplay: Switchback's six faces, Slingshot's charged flight
  through the arch, The City That Unwinds' three winders and ending, and a
  Skyball volley that scored.
- Full input routes with raster submission disabled or rendering mocked:
  Tug of World, Recoil, Polarity, Ricochet, Chain Reaction, Loose Cannon, and
  Wrecking Crew.

Run the shared-engine contacts suite with `node qa/collision-regression.cjs`.
For baseline comparison, set `BASELINE_ENGINE` to a local copy of the pre-update
engine. The fixture hooks are added only to test instances; the public builds
do not contain them. These are targeted regressions and input routes, not an
exhaustive playthrough of every route, decorative prop, or speed and angle.
