# MTR Schedule Manager

A desktop application for visualizing and managing train schedules on [Minecraft Transit Railway](https://www.minecrafttransitrailway.com/) servers.

![Build](https://github.com/kk-prod-dev/MTR-Schedule-manager/actions/workflows/build.yml/badge.svg)
![Version](https://img.shields.io/github/v/release/kk-prod-dev/MTR-Schedule-manager)

---

## Features

- **Live timetable dashboard** — see all trains at any station in real time, with platform conflict detection
- **Train graph** — space-time diagram showing all trips across stations
- **Route cards** — metadata, train consist diagram, per-stop timetable with live deviations, schedule formula
- **Editor** — free-form canvas for designing printable station timetables (Aushangfahrplan): insert a live timetable with filters and column selection, format text and shapes, presets, share codes, PNG export
- **Desktop notifications** — alerts for new platform conflicts across the whole network and route delays, with thresholds and a favorites-only mode
- **Conflict detection** — highlights platform overlaps and minimum-interval violations
- **Draft routes** — plan new lines before adding them to the server
- **Multi-server support** — manage and switch between multiple MTR servers
- **7 languages** — English, Russian, German, French, Polish, Portuguese, Czech
- **Auto-updates** — notified of new releases with in-app changelog

---

## Requirements

- MTR server with the **web map** enabled (same URL you open in a browser)
- Windows 10+, macOS 11+, or Linux (AppImage)

---

## Installation

Download the latest installer from [Releases](https://github.com/kk-prod-dev/MTR-Schedule-manager/releases).

| Platform | File |
|----------|------|
| Windows  | `MTRScheduleManager-Setup-x.x.x.exe` |
| macOS (Apple Silicon) | `MTRScheduleManager-x.x.x-arm64.dmg` |
| macOS (Intel) | `MTRScheduleManager-x.x.x-x64.dmg` |
| Linux    | `MTRScheduleManager-x.x.x.AppImage` |

macOS builds are unsigned — on first launch, right-click the app and choose **Open**.

---

## Connecting your world

1. Open **Settings** in the app
2. In the **MTR Servers** section, type your server's web map URL (e.g. `http://localhost:8888`)
3. Press **+** to add it
4. Select it from the dropdown — stations and routes load automatically

`http://localhost:8888` is always available as the default for local worlds.

### MAGIC MTR

The standard MTR web map API powers station schedules, the train graph, conflict analysis and route cards. Drafts, favourites, the timetable editor and the schematic network map also work with a standard MTR connection.

If your server runs MAGIC MTR, set its dashboard address under **Settings → MAGIC MTR**. The app defaults to port `8088` on the MTR host with the same HTTP or HTTPS scheme. If your server uses different schemes for MTR and MAGIC, enter the full MAGIC dashboard origin supplied by the administrator.

Public MAGIC data is available without signing in:

- **Next 24 hours** appears below the regular station arrivals. Times use the display time zone and the board marks the date when it crosses midnight.
- **Depots and trains · MAGIC** appears in a route card. The card shows the depots, sidings, active trains and next stops the server can identify, with coordinates available to copy where supplied.
- **Geographic map** opens the server's Livemap. If it blocks embedding, use **Open in browser**. **Network scheme** opens the separate schematic editor and its exports.

If a public endpoint fails after a successful fetch, the app marks its last snapshot as stale and shows its update time. The ordinary MTR views remain available.

To link your Minecraft identity, run `/magic auth` in-game on the selected server and enter the six-digit one-time code under **Settings → MAGIC MTR**. The status shows whether the linked account has map-editing permission. The same panel can unlink the account. The link is scoped to the selected server and dashboard and lasts until the session expires or the app exits. The geographic tab opens the public viewer. Train controls are planned for a separate phase.

MAGIC 1.6.0 is the API reference version used for development and fixtures. Live public API checks and outstanding compatibility tests are recorded in the [2.0 release verification](docs/release-2.0-verification.md).

- **IDs.** The MTR map uses padded hex strings such as `00000000000000AB`. MAGIC arrivals use unpadded lowercase hex such as `ab`. The two match. Compound IDs such as `0001-0002-0000-0004-0000-0006` keep their segment boundaries. The examples of compound route IDs in the endpoint reference do not establish an alias for the single-part MTR route ID.
- **Speed and platforms.** The reference labels `speed` as blocks per tick. MAGIC 1.6.0 reads the MTR speed field directly and its own Livemap multiplies by 3600, so `0.02` is displayed as 72 km/h. MAGIC supplies a platform ID such as `000000000000004C` on the train. If the name is absent, Schedule Manager asks MTR for arrivals at that exact platform ID and uses the name only if the answer agrees.
- **Depot data.** MAGIC reads configured counts, lengths and depot route lists via reflection. Some versions may omit the counts and lengths or produce an empty route list. The card can also link depots through a train's route and siding IDs. Missing values are shown as dashes.
- **Station board limits.** MAGIC 1.6.0 caps the result at 120 arrivals per platform and 300 per station. On an internal simulator timeout it can return its last response or an empty list with HTTP 200. A repeated snapshot clock can be detected, but a fresh empty response is indistinguishable from a genuine empty timetable.

[MAGIC API reference](https://justnoone.gitbook.io/magic-mtr/api-reference/endpoints) · [MAGIC 1.6.0 dashboard source](https://github.com/JustN00ne/magic-mtr/blob/1.6.0/common/src/main/java/org/justnoone/jme/dashboard/MagicDashboardServer.java)

On the live GeoRail profile, the MTR map uses HTTPS and MAGIC listens over HTTP on port `8088`. All four public endpoints responded with the profile set to `http://system.georail.eu:8088`. Depot, siding and train IDs were 16-character hex strings. Depot route lists were empty, and counts, lengths and speeds were omitted. The route card linked a depot through a train's siding ID and confirmed a platform name through the MTR map API.

---

## Development

```bash
git clone https://github.com/kk-prod-dev/MTR-Schedule-manager.git
cd MTR-Schedule-manager
npm install
npm run electron   # run in dev mode
```

### Build installers

```bash
npm run dist:win    # Windows (.exe)
npm run dist:mac    # macOS (.dmg) — requires macOS
npm run dist:linux  # Linux (.AppImage) — requires Linux
```

CI builds all three platforms on every push to `main` (artifacts in the
Actions run); pushing a `v*` tag also attaches them to the GitHub Release.

### Stack

| Layer | Technology |
|-------|-----------|
| Desktop shell | Electron |
| Local server | Node.js + Express |
| Frontend | Vanilla JS / HTML / CSS |
| Storage | File-based JSON |

### Project structure

```
├── electron/        # Main process & preload script
├── public/          # Frontend (app.js, index.html, style.css, i18n-extra.js)
├── src/             # Backend (schedule.js, store.js, poller.js)
├── build/           # App icons
├── server.js        # Express API server
├── config.js        # Default configuration (BASE_URL, ports, paths)
└── package.json
```

### Key files

- `public/app.js` — all frontend logic, rendering, i18n, state
- `public/boardEditor.js` — the Editor tab (fabric.js canvas for printable timetables)
- `public/i18n-extra.js` — translations for DE / FR / PL / PT / CS
- `src/schedule.js` — timetable calculation, conflict detection, train graph data
- `src/store.js` — in-memory store with disk persistence
- `src/poller.js` — background polling from MTR API
- `server.js` — Express routes, prefs, drafts, changelog API

---

## Support

Join the Discord: **https://discord.gg/qEuc7xCfwe**

---

## License

MIT
