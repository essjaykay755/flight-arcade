# Flight Arcade
Play the entire collection at **[essjaykay755.github.io/flight-arcade](https://essjaykay755.github.io/flight-arcade/)**.

Twenty original WebGL games, each with an actual gameplay screenshot. The single-page gallery has search, category filters, and an in-page player. Game links also work individually with the **Open in new tab** button. The gallery is responsive; the games are designed for desktop keyboard and mouse.

See [Flight Deck Update](RELEASE-NOTES.md) for the gameplay and presentation changes. Personal bests are stored in your browser, not sent to a server.

See [Collision update and regression notes](COLLISION-QA.md) for the movement and collision repairs.

## Repository layout
- `index.html` / `gallery.css` / `gallery.js`: one static gallery and its inline player
- `games/`: 20 independently playable HTML builds
- `shots/`: 20 compressed screenshots captured from the playable games
- `src/`: editable engine, game code, and build scripts
- `QA.md`: per-game test notes; these checks are not a hardware FPS benchmark

No account, backend, dependency download, or third-party CDN is required to run the games. Host the root directory as a static site, or download the repository and open `index.html`.

To rebuild the shared-engine games with Python 3, run `python build.py --out ../../games` inside `src/collection`. For Slingshot, run `python build.py` inside `src/slingshot`, then copy `SLINGSHOT.html` to `games/slingshot.html`. Existing individual game repositories are separate releases.

Three.js is vendored under its MIT license. In-game models and textures were created in code. Screenshots are gameplay captures, not concept art.
