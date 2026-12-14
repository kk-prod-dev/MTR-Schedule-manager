# Профили, настройки и локальные данные

Точки входа — `savePrefsToServer`, `buildPrefsPayload`, `loadPrefsFromServer`, `boardEditorPrefsFields` и `networkSchemePrefsFields` в `public/app.js`, `/api/prefs` и `/api/server-url` в `server.js`, хранилище `src/store.js` и IPC в `electron/main.js` / `electron/preload.js`.

Electron передаёт `MTR_DATA_DIR` в Express из своего `userData`; самостоятельный `npm start` по умолчанию использует `data/`. Настройки и кеши отделены от исходников. При смене MTR-профиля защищайте завершение асинхронных запросов на сервере и в UI, включая старые запросы при переключении A → B → A. Ревизия профиля и измерение участвуют в проверке ответов MAGIC; см. [MAGIC](magic.md), тесты `tests/profileSwitch.test.js`. Для записи путей используется отдельный каталог `magic-train-history/`; см. [схему станции](station-map.md).

### Favorites

- Favourites are bound to the MTR server: entries carry `server` (= `currentServerKey()`, i.e. `settings.serverUrl || DEFAULT_SERVER`) and `isFavOnThisServer` hides other servers' entries everywhere (☆ state, favourites bar). Legacy entries without `server` are adopted by the current server in `renderNextFavorites` once its station list is loaded and the station exists there; until then (or if the station is gone) they show struck-through (`.next-fav.missing`) — a station of another server can't be selected, so ☆ can't remove it: every chip has its own × (`data-fav-remove`)
- Routes are favourited as a PAIR with their reverse (`favoriteRoutePairIds` via `reverseRouteId`); removing either direction removes both. A route without a reverse is handled as a single entry

### buildPrefsPayload

- Обычное сохранение и штатное закрытие используют один payload. Electron запрашивает его у основного view перед закрытием и синхронно сохраняет через IPC. Express и IPC принимают запись только для актуальной ревизии профиля и более нового номера сохранения.
- `scheduleEditsByProfile` хранит сдвиги рейсов и маршрутов и переносы платформ по паре из адреса MTR и измерения. Перенос дополнительно содержит ID станции. Смена профиля активирует его набор и сбрасывает временный стек Undo/Redo.
- Старые общие `overridesV2`, `routeOverrides` и `platformOverrides` архивируются в `unassignedScheduleEdits`. Адрес последнего выбранного сервера в старом файле не определяет владельца записи. До преобразования `prefs.json` копируется в `prefs.json.before-local-schedule`. Замена идёт через временный файл в том же каталоге, ошибка миграции оставляет исходный файл доступным. Старые браузерные записи также архивируются без назначения профиля.
- `store.loadFromDisk` и `store.readDelayHistory` читают снимки только с подходящим ключом сервера и измерения. Старые записи без ключа остаются на диске до штатного обновления кеша или очистки истории. Приложение получает новый снимок при восстановлении связи.
- Пока Fabric восстанавливает холст, `BoardEditor.getPersistedState` возвращает исходный снимок загрузки. Смена профиля останавливает живые отметки в редакторе схемы.

---

## Data directory

Stored in Electron `userData` (e.g. `%APPDATA%/MTR Schedule Manager/`):
- `prefs.json` — user settings
- `topology.json` — cached station/route topology
- `departures-cache.json` — cached departure times
- `draft-routes.json` — локальные черновики маршрутов
- `pending-changelog.json` — shown once then deleted

### renderServerList / getServerList

- Must be **global scope** (not inside `initSettingsUI`) — called from `refreshAllViews`
- `DEFAULT_SERVER = "http://localhost:8888"` always in list, cannot be removed
- `serverList` must be in both `savePrefsToServer()` payload AND `buildPrefsPayload()` (beforeunload)
