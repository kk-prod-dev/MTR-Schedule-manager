# Конфликты, обороты и опоздания

Серверные входы в `server.js` — `/api/analytics/all-conflicts`, `/api/analytics/conflict-scan`, `/api/analytics/live-delays`, `/api/routes/:id/conflicts` и `/api/turnaround-chain`. Начните с `buildStationSchedule` и `getTurnaroundChain` в `src/schedule.js`, затем ищите в `public/app.js` `computeConflicts`, `renderGraph`, `setupContextMenu`, `autoResolveStation` или `runNotificationChecks`. Временные координаты и фильтры графика описаны в [расписании](schedule.md).

### Conflict detection

- Physical overlap always flagged
- Minimum interval configurable via slider (`state.minIntervalMin`)
- Исключается точная пара рейсов оборота. Остальные рейсы обратного маршрута проверяются. Занятость платформы и минимальный интервал учитывают переход через полночь.
- «Проблемные места» сканируют сеть порциями. В локальном варианте запрос к Express передаёт снимок активного набора правок и ревизию профиля. При переключении режима или изменении набора прежний результат сканирования отбрасывается.

### Turnaround chain (linked edits)

- Forward/reverse routes are linked through termini: arriving trip ≈ departing reverse trip (pairs built by `buildStationSchedule` at each terminus, 5 min tolerance + same platform)
- `GET /api/turnaround-chain?routeId=&t0=` (`getTurnaroundChain` in schedule.js) walks pairs at BOTH termini → full chain of trips that must move together; S19-like routes (never enter depot) chain the whole day and may close into a cycle (guarded by seen-set)
- `applyReverseShift` применяет к связанным рейсам тот же итоговый сдвиг с учётом их маршрутной составляющей. Запоздалый результат отбрасывается после смены профиля или правок. При сбое используется известная пара станции.
- Shift-drag (whole route) uses `bumpRouteOverrideWithReverse` — bumps `reverseRouteId` too (from `/api/routes`, or lazily from the chain endpoint when `state.routes` not yet loaded)
- Кеш обратных маршрутов принадлежит снимку топологии и учитывает набор остановок черновиков. Совпадающие IDs и время снимка на разных серверах не объединяют кеши.
- Ctrl+click a dashboard block / graph line (or context menu item) highlights the whole chain: `state.chainHl` Set of `routeId:t0`, CSS classes `chain-hl`/`chain-dim`, Esc clears
- Dashboard hover: hovering a block adds `.eb-hover-focus` to it and `.eb-hover-pair` to its conflict partners (found via `state.conflictDetails` + `data-entry-key`), elevating z-index so a densely-packed pair pops out immediately; switches on every mousemove, cleared on mouseleave
- Conflict auto-resolve: `solveStationConflicts(rawEntries, minIntervalMs)` is a bounded greedy solver (MAX_ITER 300, per-trip cap ±20 min) that repeatedly shifts the LATER train of the earliest conflict right to exactly minInterval, freezing pairs it can't clear within the cap; `autoResolveStation(stationId)` fetches the schedule, runs it, and commits PER-TRIP overrides WITHOUT turnaround-chain alignment (chain alignment would overwrite independent shifts and blow up on S19 whole-day chains). Exposed as a "Resolve by shifting" button on Problem-areas station cards. Problem-areas also has a "Currently delayed" section from `/api/analytics/live-delays`

### Context menu on the train graph

- The same `setupContextMenu` handles both `.entry-block[data-eidx]` (dashboard) and `[data-tref]` (graph trip line); for the graph it synthesises a dashboard-shaped `ctxEntry` from `state.graphTripRefs`, so the menu body is one code path
- Conflict shift suggestions: on the dashboard every conflict is at the SAME station, so `ctxEntry.effArrival` works. On the graph one trip conflicts at MANY stations, so `graphConflictPartners` attaches per-conflict `_meArrival`/`_meEnd` (+ `_stationName`) and the shift loop prefers those. Getting this wrong silently produced nonsense shifts computed against the first stop
- Suggestions with |shift| < 1 min are dropped and the list is capped (MAX_SUGGESTIONS) — a graph trip can otherwise generate a dozen entries

### Route pairs in Problem areas

- All three route lists (conflicts-by-route, "Currently delayed", "Largest average delay") collapse forward+reverse into ONE card via `routePairKey`/`routePairMemberIds`/`routePairLabel` — one train on a turnaround, so both directions are late by the same amount
- Label = `name · ICE330/ICE332`, or a single number when both directions share it. The name is taken from one direction, so routes whose NAME encodes a direction ("A > B") show one of the two — the number rule is what the user specified
- Delay values are merged by MAX (they should be equal anyway); conflict station sets are merged by union

### Route-card shift

- Conflict shift in the card: `openRouteModal` keeps `computeConflicts` `details` for our trips as `state.lastRouteConflictPairs` (`"t0|stationId"` → `{me, partners}`); `routeConflictFix` shifts OUR trip — later past the partner's departure + min interval if we arrive after it, earlier if before; worst partner wins, whole minutes, ≥1. The button (`[data-nxc-shift]`) does `pushUndoSnapshot` + `setOverride` (no turnaround chain, like the board panel) and reopens the card to recount
