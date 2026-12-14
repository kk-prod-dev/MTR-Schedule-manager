# Локальный REST API

Объявления маршрутов — в `server.js`; маршруты MAGIC монтируются отдельно через `createMagicAuthRouter` и `mountMagicData`. См. [MAGIC](magic.md), [конфликты](conflicts.md) и [расписание](schedule.md) для тематических эндпоинтов.

| Method | Path | Purpose |
|--------|------|---------|
| GET | `/api/stations` | All stations from topology |
| GET | `/api/routes` | All routes (real + drafts) |
| GET | `/api/stations/:id/schedule` | Station dashboard data |
| GET | `/api/routes/:id` | Single route detail |
| GET/POST | `/api/server-url` | Get/set MTR server URL |
| GET/POST | `/api/prefs` | User preferences |
| GET | `/api/status` | Server status + version |
| GET | `/api/pending-changelog` | One-time changelog (deletes after serving) |
| POST | `/api/drafts` | Create draft route |
| PUT | `/api/drafts/:id` | Update draft route |
| DELETE | `/api/drafts/:id` | Delete draft route |
| GET | `/api/stations/:id/arrivals` | Live arrivals for train consist |
| GET | `/api/scheme-data` | Stations with world coords + routes, for the network-map generator |
| POST / GET | `/api/scheme-view`, `/api/scheme-view/:id` | In-memory map for «Open in browser» (map.html#v=), polled by rev |

`GET /api/routes/:id` возвращает детали маршрута. Таблица рейсов загружается отдельным запросом `GET /api/routes/:id/timetable`. Для черновиков есть также `GET /api/drafts` и `GET /api/drafts/:id`.
