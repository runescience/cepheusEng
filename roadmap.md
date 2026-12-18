# Cepheus Engine Companion: Roadmap

Suggestions for adding a map page, ported from `/home/joel_siragher/proj/free-trader-joe`.
Items are unconfirmed. The "FTJ adaptation review" section below was added after reading the FTJ source. Open questions are listed at the end.

## Source: what FTJ has

- Canvas hex grid (10x12) in `static/script.js` ("Sector Hex Map"), styled in `static/style.css` (`#hex-canvas`, `.hex-legend`, `#hex-journal`, `#ctx-menu`).
- Right-click context menu: color tag, label (10 characters max), clear.
- Per-hex event journal with timestamps.
- Active-hex tracking, region tint, legend.
- Persistence in `localStorage` (`ftj:hexnotes`, `ftj:activehex`).
- "Roll Sector Scan" is tied to FTJ's D66 oracle tables (`oracle.js`). It does not port as is.

## Phase 1: Page structure (done)

- Add a tab nav to `index.html` with "Character" and "Map" pages. Use the `.page` / `.page.active` pattern from FTJ.
- Keep the no-build, vanilla JS approach. Put the map code in a new `static/map.js`, not in `script.js`.
- Namespace storage keys (`cepheus:map`, `cepheus:activehex`).

## Phase 2: Port the basic map (done, includes the "Roll Scan" entry)

- Copy the hex drawing, hit-testing, context menu, label input, journal and legend from FTJ.
- Change the grid to a Traveller subsector (8 columns x 10 rows, hex IDs like `0101`).
- Replace the FTJ blue-steel hex colors with colors from the Cepheus parchment palette.
- Fix the FTJ issues seen in the code:
  - Journal text goes into `innerHTML` without escaping. Escape it.
  - The `hexUpdateNote` signature is checked with `typeof`, which is unneeded.
  - ~~`btn-hex-discover` missing from the HTML.~~ Checked: it exists in FTJ `index.html` (line 125, Travel Rolls panel). The real issue is that it is wired to the D66 scan, so it needs a new target if the scan is changed. No fix needed for the port.

## Phase 3: Cepheus-specific hex data

- Per hex: world name, UWP string (starport, size, atmosphere, hydrographics, population, government, law level, tech level), trade codes, bases, travel zone (Amber/Red).
- Show the starport letter and an Amber/Red marker on the hex. Show the full UWP in a side panel when a hex is selected.
- Draw jump routes between hexes (click two hexes to link them, with jump number 1-4).
- Derive trade codes from the UWP automatically.

## Phase 4: Generators (optional)

- World generator following the Cepheus Engine SRD (UWP rolls, trade codes, bases).
- Subsector generator with the standard 50% chance of a world per hex.
- A "Roll world" action on an empty hex.
- Replaces FTJ's Sector Scan oracle.

## Phase 5: Save, load and integration

- Export and import the map as JSON, separate from the character sheet.
- Link the character's homeworld field (from the career wizard) to a hex on the map.
- Print-friendly view of the subsector.

## Later ideas

- Pan and zoom for multi-subsector sectors.
- Multiple saved maps.
- Ship position marker and a jump log.

## Open questions

1. Tab nav in `index.html`, or a separate `map.html`?
2. Keep a generic grid, or use the Traveller 8x10 subsector layout?
3. Hex data: UWP fields, or only color, label and journal?
4. Drop the scan oracle, or replace it with a Cepheus world generator?
5. Map saved in the character JSON, or in its own file?

Defaults if not decided: tab nav, 8x10 grid, UWP plus label, no oracle, separate map JSON.

## FTJ adaptation review: sector scan, context menu, travel rolls, supplies, cargo

Reviewed `static/script.js` (hex map, QD travel, supply, cargo), `static/oracle.js`, `static/saveload.js` in FTJ.

### What adapts with little change

| FTJ piece | Where | Cepheus use |
|---|---|---|
| Context menu (`#ctx-menu`, `showCtxMenu`, `openNoteInput`, `commitNoteInput`) | `script.js` ~L360-420, ~L530-610 | Port as is. Add a "Roll Scan" entry (FTJ already has `ctx-roll-discover`) and later "Roll world". |
| D66 sector scan tables (`FTJ_SECTOR_DISCOVER`, `_SIGNAL_TYPE`, `_HAZARD_TYPE`, `_VESSEL_TYPE`, `_VESSEL_MOTIVE`, `_DISCOVERY_TYPE`) | `script.js` L1228+ | Reusable as text. D66 is also native to Traveller tables. Rename "Sector" to "System" or "Hex" in the text. |
| `rollSectorDiscover` structure (roll, branch by range, log, tag the hex with color and note) | `script.js` L425-525 | Reusable shape. Rewrite the body so it does not depend on threads, derelicts or crew (see conflicts). |
| Supply tracker (`supplyAdjust`, low-value warning) | `script.js` ~L190-230 | Pattern only. The fields change (see below). |
| Cargo manifest table (`cargoAdd`, `cargoSetField`, `cargoTotalValue`) | `script.js` ~L1037, L1134-1195 | Good base for a ship cargo list. Needs tons, origin world, and buy/sell DMs. |
| Mishap list (`FTJ_MISHAPS`) | `script.js` L1290 | Reuse as flavor for a failed jump or navigation roll. Fuel and hull effects must be rewritten. |
| Per-hex event log, `logEvent` | `script.js` L49 | Reuse. Escape the text before `innerHTML`. |

### Conflicts and mismatches

1. **What a hex is.** An FTJ hex is an area of space you scan for contacts. A Traveller hex holds one star system (a world, or nothing). If the scan fills an empty hex with "Signal" or "Hazard", that conflicts with Phase 3/4, where the hex holds a UWP world. Suggested fix: keep the scan as an in-system or deep-space event roll for the active hex. Do not use it to decide what the hex contains. World generation stays in Phase 4.
2. **Dice.** FTJ uses D66 and d6 thresholds (`Math.random() > 0.5 - skill*0.06`). Cepheus checks are 2d6 + skill + characteristic DM, target 8+. Rewrite every success check. Reaction should be the Cepheus 2d6 reaction, not the FTJ D66 `FTJ_REACTION`. D66 tables for events can stay.
3. **Time model.** FTJ's QD (quarter-day watch) advance drives travel, supply use and the scan (`qdAdvance`). Cepheus has jump (about a week) plus in-system days. There is no equivalent of QD. Replace the QD advance with a "Jump" action: pick destination hex, check jump distance against the ship's jump rating, spend fuel, advance days.
4. **Supplies.** FTJ tracks `fuel`, `rations` (1 each per watch) and `credits`. Cepheus tracks jump fuel in tons (by hull size and jump number), power-plant fuel, life support, and passengers. Do not copy the 1-per-watch model. Credits already exist on the character sheet (`charCredits`), so a second `supply.credits` would drift out of sync. Use the sheet value, or a ship account with an explicit rule.
5. **Crew and ship state.** FTJ's travel, trade and repair checks read `crewRoster`, `shipState`, `ROLE_ACTION` (Pilot, Engineer, Trader roles). Cepheus has none of these. The character sheet has one character with skills. Phase options: (a) use the active character's Pilot, Navigation, Engineering, Broker skills, (b) add a small ship/crew panel later. Option (a) is smaller and needs no new data.
6. **Dependencies in the scan.** `rollSectorDiscover` calls `threadBtn`, `generateAndShowDerelict`, `crewSkillFor`, `logEvent`, and writes to `hexNotes`. Cepheus has no threads or derelict generator. Drop the thread buttons and derelict button, or port `generateDerelict` separately and as its own item.
7. **Cargo and trade rules.** FTJ's trade is a flat `(2d6)*100` plus 10% of cargo value on success. This has no relation to Cepheus speculative trade: trade goods with a D66 table (check the SRD), purchase and sale DMs from the world's trade codes, Broker skill, cargo in tons. Phase 3 trade-code derivation is a prerequisite for doing this properly. Until then, cargo can be a plain manifest (item, tons, buy, sell).
8. **Storage.** FTJ keeps everything in `localStorage` under `ftj:*` and saves a bundle in `saveload.js` (it requires a captain name). Cepheus saves a character file through `gatherData`/`applyData`. Use `cepheus:*` keys for map, ship, cargo and supplies, and keep the separate-map-JSON default. Do not copy `globalSave`'s captain requirement.
9. **Key format.** FTJ hex keys are `"col,row"` with 0-based values and the label "Sector 0101". Traveller IDs are `0101` to `0810`. Store the Traveller ID as the key to avoid conversion code in Phase 3 and in the homeworld link.
10. **Escaping.** Besides the journal, FTJ puts `item`, thread names and similar strings into `innerHTML` and `value="..."` (cargo rows) and into inline `onclick` strings with manual quote escaping. Do not port those. Use `textContent`, DOM creation, and event listeners. Cepheus `renderInventory` has the same `value="${item.name}"` problem and should be fixed at the same time.
11. **Global names.** FTJ defines `d6`, `d66`, `pick`, `logEvent`, `hexNotes` globals. The Cepheus files use plain globals and patch `gatherData`/`applyData` by reassignment. Put the map code in an IIFE or object in `map.js` to avoid collisions with `roll2d6` and the existing patches.
12. **Oracle.** `oracle.js` (yes/no, chaos, scene, phrase) is solo-play tooling for FTJ and has nothing to do with a Cepheus companion. Do not port it.

### Proposed placement in the phases

- **Phase 2 (add):** context menu with a "Roll Scan" entry. Scan result goes into the hex journal. Scan uses the FTJ D66 tables with renamed text, with no thread or derelict buttons.
- **Phase 3 (add):** per-hex "Travel" action from the active hex to a target hex: jump distance, fuel in tons, days. Uses the active character's skills with a 2d6+DM check against 8.
- **Phase 3 (add):** cargo manifest in tons with origin world. Plain list first.
- **Phase 4 (add):** speculative trade (purchase and sale DMs from trade codes, Broker skill) once trade codes exist.
- **Not ported:** oracle tables, QD watches, crew roster, threads, derelict generator, FTJ global save.

### Additional open questions

6. Should travel checks use the active character's skills, or a separate ship/crew panel?
7. Is the scan an in-system event roll (suggested), or should it still decide hex contents?
8. Where do credits live: the character sheet only, or a separate ship account?
9. Should the derelict generator be ported as its own item, or dropped?
10. Cargo: plain manifest first, or full speculative trade rules?
