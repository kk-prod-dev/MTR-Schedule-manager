# Интерфейс, оболочка Electron и диагностика

Ищите DOM-разметку в `public/index.html`, поведение в `public/app.js`, базовые стили в `public/style.css`, компоновку в `public/layout.css`. Начальные точки для навигации — `switchToTab`, `syncNextLayout`, `updateNextPageTitle`; для ошибок запуска — `buildDiagnosticReport`. Для заголовка окна используйте `electron/main.js`, `electron/titlebar.html`, `public/titlebar.js` и IPC в `electron/preload.js`. Переводы и вкладка инструкций описаны в [локализации](i18n.md).

### Event listeners

- `initSettingsUI()` called multiple times (init, refreshAllViews, language switch)
- Guard all button listeners with `if (btn && !btn._hasListener) { btn._hasListener = true; ... }`
- Modal buttons (`editDraftInModalBtn` etc.) are recreated on each render — guard prevents duplicate listeners

### State management

- `state.stations`, `state.routes` — cleared on server switch
- `state.lastScheduleData` — current station dashboard data
- `state.currentDashboardEntries` — entries for visible blocks
- `_carsCache` keyed by `routeNumber` (string) to avoid float64 `routeId` precision loss
- `settings` object persisted via `/api/prefs` POST and `beforeunload` → `buildPrefsPayload()`

### Diagnostic report (bug reports)

- `_diagLog` ring buffer (top of app.js, installed BEFORE everything so it catches init errors) wraps `console.error`/`console.warn` and listens to `window` `error`/`unhandledrejection`, keeping the last `_DIAG_LOG_MAX` lines
- `buildDiagnosticReport()` assembles a readable text report (app/server status from `/api/status`, environment, settings without secrets, state counts, the log buffer); `downloadDiagnosticReport()` saves it. In Electron it uses a native Save dialog via the `save-diagnostic` IPC (`ipcMain.handle` in main.js + `saveDiagnostic` in preload); in the browser it falls back to a Blob download. "Bug-report diagnostic file" button in Settings
- MAGIC introduced one-time codes, in-memory sessions and linked identities. Keep all of them out of diagnostics. Review the report before sharing. See [MAGIC](magic.md).

### Custom window title bar (Electron)

- `BrowserWindow` with `titleBarStyle: "hidden"` + `titleBarOverlay` (Win/Linux: native min/max/close drawn by the OS in our colours; macOS: traffic lights). The window's OWN webContents loads `electron/titlebar.html` (logo + name + MTR status, drag region on the bar, sandboxed, no preload); the app runs in a `WebContentsView` (`appView`) laid out at `y = TITLEBAR_H` (40) by `layoutAppView` (0 in fullscreen). A separate view instead of a strip inside index.html, so the page keeps its full viewport and every `100vh` layout stays correct
- Everything that used `mainWindow.webContents` for the APP now uses `appView.webContents` (load URL/loading.html, F12, `setWindowOpenHandler`). The title bar page's viewport is the whole window (hidden under the view) — its bar height is explicit (`?h=`), never `100%`
- Closing: a window close does NOT unload a child view's page, so `beforeunload` (prefs save) wouldn't run. `close` handler prevents, calls `appView.webContents.close({ waitForBeforeUnload: true })`, closes the window on `destroyed` (3 s fallback)
- Colours: `public/titlebar.js` reads `--bg/--text/--muted/--accent` from the page and sends `set-titlebar-theme`; main validates `#hex`, calls `setTitleBarOverlay` and `applyTheme()` in the title bar page
- **Drag region ONLY on `.bar`, never on `html/body`**: the title bar page spans the whole window under the app view, and on Windows `-webkit-app-region: drag` is a window-level hit-test — with drag on body the WHOLE window answered HTCAPTION and the app stopped receiving clicks. Check with `WM_NCHITTEST` (bar = 2, below = 1)
- The bar shows the short MTR status from `#statusBadge.dataset.next` (set in `refreshStatus`). The main process validates and caps the text. `titlebar.js` adds `html.has-titlebar` in Electron, and the web app places the badge in the sidebar when running in a browser.

### Interface 2.0

- `public/style.css` contains shared component styles. `public/layout.css` defines the palette, typography and layout. The application loads both at startup.
- Nav icons are CSS masks on `.tab-btn::before` (`--nx-ic` data-URI SVG). `applyI18n` overwrites the `textContent` of anything with `data-i18n`, so markup inside a `.tab-btn` is only allowed when the label itself is a child with `data-i18n` (the problems item: `.tab-label` + `#nextProblemsCount` badge). Page title in the header = active item's label, for the station board = station name (`updateNextPageTitle`, called from `switchToTab`, `restoreFromUrlHash`, `applyI18n`)
- Spec of the mockups (Codex Design canvas) with per-element status: `docs/ui-next-spec.md`.
- **Section tools move into the header**: `syncNextLayout()` (from `updateNextPageTitle`) moves the active tab's direct `.controls` into `#nextHeadTools`, the ☆ into `#nextTitleExtra`, dashboard zoom/reset into the board bar, `#graphLegend` into the graph bar (`nxMove` leaves a comment marker, `nxRestoreAll` puts everything back first). It also sets `body[data-nx-tab]` (`schedule|graph|routes|problems|scheme|boards|…`) and splits the «Редактор» tab into two menu items (`#nextNavScheme` with `data-board-mode="scheme"`; both share `data-tab="board"`, so `switchToTab` marks the first one — `syncNextLayout` fixes `.active`)
- Screen renderers: board bar chips + «Конфликты» panel (`nextRenderBoardBar`/`nextRenderConflicts`, pairs from `state.conflictDetails`, fix = `setOverride` per trip like `autoResolveStation`), platform plates (`nextPlatformMeta`), now flag, graph «Рейс» panel (`nextShowTrip`, opened instead of the route card on a graph click; selection kept as `{routeId,t0}` because tref indexes change on re-render), routes accordion (`nextRenderRouteGroups` from `applyRouteFilters`, stations group first), route card extras (`nextRouteCardExtras`: subtitle, KPI, conflicts), problems KPI + scope «Избранное» (`state.nxProblemsScope`). Settings have NO own side menu (the app menu is enough): cards flow in CSS columns inside `.settings-cards` (columns on a height-less wrapper — on the fixed-height panel they overflowed sideways), `.settings-footer` spans all columns. Route objects carry `stationIds/firstStationId/lastStationId/terminus` — there is no `stations` array
- An unconfigured route type uses a parallelogram with the route number (`NEXT_MARKER_DEFAULT`).
- Route card (`nextRouteCardHtml`, mockup «7 · Карточка маршрута» on the Design canvas): `renderRouteModal` calls `nextRouteCardHtml` — header (marker, name, chips «в движении · N» / «правок: N», actions), left «паспорт» (KPI, line strip, consist slot `#nxcConsist`, details) and tabs Timetable / Stops / On the line / Conflicts (`state.nxCardTab`, switched by a delegated `[data-nxc-tab]` click, panes shown via `.nxc[data-tab]`). Actions are wired by id (`reverseRouteBtn`, `openGraphForRouteBtn`, `createDraftFromRouteBtn`, `toggleFavoriteRouteBtn`, `resetRouteEditsBtn`, draft edit/delete). The late-loaded consist diagram goes into `#nxcConsist` (openRouteModal checks for it)
- `routeTripsNow(data, timetable)`: trips in progress now (by times incl. live deviation + override) and the «current» trip (in progress, else the next one). Positions on the strip are TIME fractions — stations are placed on the same time scale, so no distances are needed. The timetable marks that column `.tt-cur` and reached cells `.tt-passed`; «Сейчас» / opening the card scrolls to it (`nxcScrollToNow` — uses getBoundingClientRect, offsetLeft is relative to the modal, not the table)
- Route-card interval fixes are described in [conflicts.md](conflicts.md#route-card-shift).
- Timetable cell z-index/position stay from style.css (JS transform sticky); layout.css handles appearance — overriding position/z-index there put the deviation row over its label cell
- Dashboard train blocks use inset ring `--eb-ring` (late amber, early mint, platform moved blue) + outer glow `--eb-glow` (conflict red ring + glow, edited yellow dashed outline + glow), composed in one `box-shadow` so late+conflict shows both; hover/pair/chain-hl add white/red light. Board legend mirrors them
- List badges (`nxRouteBadge`): routes without a number show `nxShortLabel` (first word, ≤7 chars, full name in `title`); stacks dedupe by visible label+colour (`nxUniqBadges`). Station rows: the stack spans grid columns 3–4, `.nx-cell-skip` keeps the child count for the narrow layout's `nth-child` hiding
- Title-bar status is a plain «MTR онлайн» — no "polled N s ago" counter
- Sidebar navigation groups «Табло станции» and «График движения» under «Расписания». Favorites are rendered by `renderNextFavorites`. The station board shows filters, the timetable, and nearest arrivals. Problems are shown in four columns.
- Buttons: base button is dark with light text; only the ids in the `:is(#newDraftBtn…)` list are orange with #241651 text. Giving ALL buttons the dark ink colour (for orange) made every button with its own dark background unreadable (favourite chips)
- Fonts are bundled (offline app): DM Sans / DM Mono have NO Cyrillic, so `@font-face` uses unicode-range and Manrope supplies Cyrillic glyphs (`font-family: "DM Sans", "Manrope", …`). OFL licenses next to the files
- Palette: bg #0B0B0E, panel #141418, raised #1E1D24, text #FBE5DC, muted #A0928E, accent #F68349 (text on it #241651), live/now #D6FFF6, danger #FF6B81, warn #FFC86B — defined in layout.css. Mockups: Design canvas artifact «MTR Schedule Manager — новый UI»
- App icon (`build/icon.png`, `icon-512.png`, `icon.ico`, `icon.svg`) is generated from the logo glyph; small ICO sizes use an enlarged glyph
- Updates don't recreate desktop/Start-menu shortcuts and Explorer caches their icon, so after the icon change shortcuts kept the old one although the exe had the new icon. `build/installer.nsh` (`nsis.include`) calls `SHChangeNotify(SHCNE_ASSOCCHANGED)` in `customInstall` to flush the cache

### Route markers (Settings → «Метки маршрутов»)

- `public/routeMarkers.js` (global `RouteMarkers`, loaded before app.js, no app.js deps): per route TYPE a `shape` (circle, parallelogram, plaque, capsule, square, diamond, hexagon, triangle) and `content` (`none` | `number` | `icon:<train|metro|tram|bus|cable|ship|plane|fast>`). `RouteMarkers.html({type, color, number, size, cfg})` returns a `<span class="rmk rmk-<shape> rmk-<size> …">` filled with the route colour (`--rmk`, only `#hex` passes), text/icon colour picked by luminance. Sizes: `sm` (legends, route filter list — shape only), `md` (tables, nearest arrivals, problem cards, type filters), `lg` (route card header, settings preview). The app passes `NEXT_MARKER_DEFAULT` for unconfigured types
- `settings.routeMarkers` `{ [type]: {shape, content} }`, persisted through all three prefs touch points. app.js wrappers: `routeMarker(type, color, number, size)`, `routeTypeName(type)` (i18n `rtype_<type>`, falls back to the raw code), `routeMarkerShowsNumber(type)` (nearest arrivals skip the duplicate number), `rerenderRouteMarkers()`, `renderRouteMarkersSettings()` (called from `initSettingsUI` and from `populateRouteTypeFilter` once routes are loaded — rows = types present on this server + configured ones; before routes load it lists the standard MTR types)
- Used at: dashboard route filter list, graph legend, routes table, route card header, nearest arrivals, Problems route cards, type filter lists (dashboard + graph, neutral colour), route type select (friendly names). Not used on dashboard blocks / graph lines (they have their own geometry)
- Shapes are CSS `clip-path` / `border-radius` on an inline-flex span, so the width grows with the number; diamond/hexagon/triangle have explicit sizes per `md`/`lg` (they clip long numbers otherwise)
- **Offscreen screenshot scripts:** use a temporary data directory (set `userData` in Electron). Closing the window saves preferences via `beforeunload` and `buildPrefsPayload`.
