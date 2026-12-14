# Расписание, график и черновики

Начните с `src/schedule.js` (`buildStationSchedule`, `buildRouteGraph`, `buildRouteTimetable`, `getReverseRouteMap`), затем проверьте маршруты в `server.js` и вызовы в `public/app.js` (`renderDashboard`, `renderGraph`, `openRouteModal`, `gotoStationSchedule`). Входы графика и таблицы рейсов — `GET /api/route-graph` и `GET /api/routes/:id/timetable`. Источники данных — `src/mtrApi.js`, `src/poller.js`, `src/store.js`. Связанные правки и диагностика пересечений описаны в [конфликтах](conflicts.md).

### Фильтры и отрисовка

- Train graph extras (renderGraph): turnaround connectors (`.graph-turnaround-link`, forward trip end → reverse trip start at same station, base-time tolerance 6 min) and conflict markers (`.graph-conflict-marker`): (a) same station+platform closer than minInterval (connector pairs excluded via `linkedPairs`), (b) overtakes — same-DIRECTION trips whose drawn polylines cross between stations, detected by segment-vs-segment intersection in (time, pixelY) space (`segIntersect`, using `yScale`-mapped Y so it's robust to different stopping patterns); one marker per trip pair at the crossing. Opposite-direction crossings are normal and never flagged. Conflicts collected into `state._graphConflicts` (kind station|overtake, `problem`/`solution` text); markers carry `data-cidx`, station conflicts also draw a faint `.graph-conflict-link`; graph mousemove shows a problem+solution tooltip on marker hover (priority over the trip-line tooltip). Needs `stationId`/`platformName` in graph points and `reverseRouteId` on graph routes (both served by `buildRouteGraph`)
- `#entryTooltip` is re-parented to `document.body` at startup — inside the schedule section it would be invisible on other tabs (hidden parent); it serves the dashboard blocks, graph trip lines AND graph conflict markers
- Dashboard route filter: `state.routeFilter` (Set of routeId, forward/reverse are separate routeIds = direction filter), applied alongside platform filter incl. conflict counting
- Dashboard train-type filter: `state.dashTypeFilter` (Set of `entry.routeType`, rebuilt per station), applied as `typeVisible(e.routeType)` next to platform + route filters. Mirrors the graph's `graphTypeFilter`
- Graph Y axis: after building `stationsForAxis` from the manual station filter, it is further narrowed to stations actually served by a currently-VISIBLE route (`stationIdsFromVisibleRoutes`, computed from `routesToShow` which is now derived BEFORE the axis) — hidden routes' stations don't clutter the axis. Falls back to the manual selection if that leaves nothing
- Graph Y-panel scroll sync: `#graphWrap` has a horizontal scrollbar (eats clientHeight) but `#graphYPanel` does not, so their max scrollTop differed and labels drifted at the bottom. Fixed by measuring `graphMaxScroll − panelMaxScroll` and adding exactly that as the panel's `padding-bottom`
- Graph right-click: `graphWrap` mousedown bails on `e.button !== 0` — otherwise a right-click counted as a no-move "click" on mouseup and opened the route card instead of the context menu
- `.dashboard-grid-scroll` is `overflow-y: hidden` (not `visible`): CSS silently promotes `visible`+`auto` to `auto`, which showed a phantom vertical scrollbar

### Partial-overlap routes on the train graph

- `buildRouteGraph` returns `overlap: "full" | "partial"` per route. `full` = route passes through BOTH selected stations (the original behaviour). `partial` = "neighbour" route that misses A and/or B but runs along ≥2 stations of the corridor (step 2.5, after `stationUnion` is built from the full routes) — e.g. corridor A-B-C-D and a route running only B→C
- A partial route's segment spans its own first→last corridor station; direction comes from comparing corridor `distance` at those two ends (not from A/B indices, which don't exist for it)
- **The Y axis is built from FULL routes only**: step 3 skips partials, and step 4 drops a partial's points at stations outside `stationUnion` — so a neighbour is drawn only along the shared stations, with a straight line to the next common one, and its own stops never clutter the axis. A partial trip left with <2 points is skipped
- ≥2 shared stations is deliberate: a single shared station is just an interchange, not a shared stretch of track
- Client: `state.showPartial` (default **true**), "Show neighbouring routes" sidebar toggle, tagged in the legend via `graphPartialShort`; `isGraphRouteVisible` and the legend filter both honour it

### Other train-graph filters

- `state.showGraphConflicts` (default true) only gates *rendering* of `.graph-conflict-marker`/`.graph-conflict-link` — conflicts are still computed, because the tooltip and the context menu read `state._graphConflicts`
- `state.graphTypeFilter` (Set of `route.type`, rebuilt per station pair via `graphTypeFilterKey`) is checked FIRST in `isGraphRouteVisible`, before `graphRouteOverrides` — otherwise clicking a legend item would resurrect a route whose type is filtered out. Needs `type` on graph routes (served by `buildRouteGraph`)

### Time handling

- The backend expresses timetable positions in milliseconds from midnight. For raw live MTR times the UI removes the server offset before applying the selected display zone. Draft input is interpreted as UTC milliseconds from midnight.
- `effArrival` / `tripOriginMs` are UTC ms; blocks are positioned at `(toDisplayMs(ms) / MS_PER_DAY) * TIMELINE_WIDTH`
- Since v1.1.1 graphs render **from local midnight to local midnight**: axis ticks 00:00–24:00 mean user-local time, positions are shifted by `displayShiftMs()` = `(currentTzOffsetMin() − serverTzOffsetMin) * 60000` (same transform as `formatLocal`, so the axis label under a train matches its displayed time)
- Train graph: shift applied inside `xScale` WITHOUT normalization (paths must stay monotonic); midnight wrap = extra path copy at ±MS_PER_DAY. "Now" line and scroll-to-now go through `toDisplayMs`; drag deltas are relative — no shift
- `formatLocal(ms)` subtracts `serverTzOffsetMin * 60000` and adds `currentTzOffsetMin() * 60000` for display only.
- `formatUtc(ms)` — pure UTC display, used in timetable cells and axis tick labels
- Табло, график и «Проблемные места» используют один снимок отправлений MTR с уже включённым отклонением. Локальный вариант добавляет суммарный сдвиг один раз. Для общей временной оси показ черновика сначала переводит UTC в шкалу данных MTR. Якорь правки остаётся исходным `tripOriginMs`.
- Route timetable cells: `trip.times` from the API already include live deviation — display planned time as `base − trip.deviationMs`, deviation separately in parens (`formatDeviationParen`)

### Локальный вариант

- Переключатель «Данные сервера / Локальный вариант» общий для табло, графика и анализа конфликтов. Список правок показывает значения до и после, позволяет отменить правку и сбросить активный набор с подтверждением. Счётчик использует уникальные ID рейсов загруженного вида.
- `public/localSchedule.js` применяет сдвиг маршрута вместе с индивидуальной разницей. Привязка якоря выбирает один ближайший рейс из снимка. Платформа изменяется на конкретной станции. График сохраняет монотонные времена, платформенный анализ сравнивает соседние рейсы через полночь.
- MAGIC, запись фактических позиций и исходные расписания MTR используют базовые данные. Локальный слой применяется в приложении и в локальном запросе анализа.

### MTR API quirks

- `vehicleId` has a typo: `cab_foward` (not `cab_forward`) — match both
- `tripOriginMs` for real routes = time at **last stop** (MTR counts backwards)
- For drafts: `departureTimesOfDayMs` = UTC ms from midnight (absolute, not relative)
- Draft entries flagged with `isDraftEntry: true` — skip `t0ToUtcMs()` conversion

### Draft routes

- `isDraftEntry: true` in departure entry → use `t0raw` directly as UTC ms
- `draftShift = t0Offset` added so timetable calculates forward from first stop
- Stored in `data/drafts/` as JSON files
- Filtered from route list if no stops match current server's stations

### Delay shown only ahead of the train (route card)

- `buildRouteTimetable` adds `relArrivalMs` per station = `t0raw + arrivalOffsets[k] + deviation` — ms from the MTR poll moment to that arrival, negative = already passed. Derived from the RAW relative `t0raw`, so there is no time-of-day/midnight wrapping to get wrong. Drafts get `null` (their `t0raw` is absolute — see `isDraftEntry`)
- The response also carries `polledAt` (= `departures.fetchedAt`, OUR clock), so the client compares `relArrivalMs < Date.now() - polledAt`
- The client only applies this when the poll is FRESH (`LIVE_FRESH_MS` 5 min). With a stale cache (MTR offline, snapshot can be days old) every station would look passed and deviations would vanish entirely — then it falls back to showing them everywhere
- `trip.deviationMs` must stay REAL for `plannedMs = base − dev`; only the rendered parenthetical is suppressed (`devShown`). Zeroing `dev` itself would shift the displayed planned time on passed stations

### Reverse route detection (scoring)

- +100: first station of candidate = last of mine AND last = first
- +30: at least one endpoint matches
- +2×N: common intermediate stations
- +20: depot match
- -10: color mismatch (penalty only, not blocking)
- Threshold: score ≥ 30 to activate button
