# Flight Arcade QA

## Flight Deck Update

- Re-ran Chromium/WebGL startup, walking, pause/resume and offline checks on all 20 builds.
- Tested a jump input delivered just before landing in Recoil, reduced-motion defaults, stored sensitivity, and keyboard resume.
- Played the six Switchback faces through the win screen. Tested a charged Slingshot release through the bell arch, pause without accidental launch, and restart.
- Re-ran the full Recoil, Polarity and Ricochet routes in the input harness with a mocked renderer.
- Re-captured 20 in-game screenshots with Chromium. Checked the single-page player, Browse/Search filters, back navigation, image decoding, and the 390-pixel gallery layout.

The original route-level checks below are not a claim that all campaigns were cleared again after this update.

## How this was tested
All 20 games were opened offline in Chromium. The startup check rendered a WebGL frame, started gameplay, tested walking and Pause/Resume, and checked for runtime errors and outbound network requests. The extracted launcher was separately checked for its game count, filters, links, and offline launch. I used Chromium with SwiftShader, so draw counts are not an FPS benchmark for your graphics card.

The route checks below are separate from that startup check. A fixed virtual clock made long runs reproducible. Where the test used set positions or a mocked renderer, that is stated explicitly.

| Game | Gameplay verified |
| --- | --- |
| Recoil | Full input route: three fuses, both vent transfers, patrol displacement, extraction and replay. Tested again after static batching with the production physics and a mocked renderer. |
| Tug of World | Actual mouse + E haul moved the central island and locked its bridge in Chromium. All three bridges and charters were cleared through normal input handlers with rendering mocked. |
| Slingshot | Dual-line release through the bell-tower arch, single-line momentum retention, delivery, five-minute Rush ending, and all rivals scoring. |
| Polarity | First charging stage verified while rendered. Full three grids, two launches, reversal, ending and replay verified with accelerated Chromium and paused raster submission. |
| Sky Heist | Full input route: five ingots, physical bridge, extraction and replay, no falls. |
| Anchorless | Drift, capture, carried weight, home delivery and ending conditions exercised using test positions. Full live harbor route not cleared. |
| Switchback | All six gravity faces, landing checkpoints, ending, pause and restart through regular controls. |
| Wrecking Crew | Three actual pendulum demolition hits, both bridges, win, replay and pause. |
| Ricochet | Three aerial hoops, 2,400 points, 3× combo, zero falls and replay; full route retested after static batching with a mocked renderer. |
| Loose Cannon | Six physical relays, both bridges, win/replay/pause; isolated checks for extend, vault and recall. |
| Big Sweep | Ordinary jump, wind and grapple input collected and banked three airborne crates across three islands. Five-crate finish and replay verified using test positions; full unaided delivery run not cleared. |
| The City That Unwinds | Full input route: three winders, cores and transfers, return to the bell ward and finish. |
| Highline | Ordinary input cleared three different gates and showed combo/ground reset. All gate scoring and finish/replay verified with test positions; no complete unaided run. |
| Skyball | Actual player volley scored; full match ran to final score and replay. |
| Getaway | Case stolen from the rival, all three roof seals and extraction, with no interceptions or falls. Result and replay checked. |
| Chain Reaction | All three speed gates, wall breaks and cascades, both bridges, win and replay. |
| Last Island | Trigger order, sinking districts, checkpoint transitions, and ending verified with test positions; full escape route not cleared. |
| Orbit | Ordinary E/F timing inputs cleared all seven shields in the final build, then verified the win and replay. |
| Parcel Panic | All five clean, on-time deliveries in Chromium. Silver ending and replay passed; Gold aerial score was not cleared in that run. |
| Double Trouble | Rescue, three tandem crossings, paired pads and final beacon cleared via browser controls. Also checked local co-op selection, grapple and rescue interactions. |

## Limits
These are compact offline games. No online matchmaking was tested or built. The tests do not establish frame rates on a specific GPU or cover every possible collision, timing, or camera edge case.
