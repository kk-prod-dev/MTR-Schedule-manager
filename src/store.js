const fs = require("fs");
const path = require("path");
const readline = require("readline");
const config = require("../config");

const TOPOLOGY_FILE = path.join(config.DATA_DIR, "topology.json");
const DEPARTURES_CACHE_FILE = path.join(config.DATA_DIR, "departures-cache.json");
const DELAY_HISTORY_FILE = path.join(config.DATA_DIR, "delay-history.jsonl");
const profile = () => JSON.stringify([config.BASE_URL, config.DIMENSION]);

// In-memory состояние — то, что реально используется при ответах API.
// Дублируется на диск, чтобы при перезапуске сервера не ждать
// заново первого опроса.
const state = {
  topology: null, // { stations: [...], routes: [...], dimensions: [...], fetchedAt }
  departures: null, // { currentTime, cachedResponseTime, departures: [...], fetchedAt }
  lastTopologyError: null,
  lastDeparturesError: null,
};

function ensureDataDir() {
  fs.mkdirSync(config.DATA_DIR, { recursive: true });
}

function loadFromDisk() {
  ensureDataDir();
  const selectedProfile = profile();
  // The old cache could belong to the server selected before the last switch.
  const matches = data => data?.cacheProfile === selectedProfile;
  try {
    if (fs.existsSync(TOPOLOGY_FILE)) {
      const data = JSON.parse(fs.readFileSync(TOPOLOGY_FILE, "utf8"));
      if (matches(data)) state.topology = data;
    }
  } catch (err) {
    console.warn("Не удалось прочитать сохранённую топологию:", err.message);
  }
  try {
    if (fs.existsSync(DEPARTURES_CACHE_FILE)) {
      const data = JSON.parse(
        fs.readFileSync(DEPARTURES_CACHE_FILE, "utf8")
      );
      if (matches(data)) state.departures = data;
    }
  } catch (err) {
    console.warn("Не удалось прочитать сохранённые отправления:", err.message);
  }
}

function setTopology(data) {
  state.topology = { ...data, fetchedAt: Date.now(), cacheProfile: profile() };
  state.lastTopologyError = null;
  ensureDataDir();
  fs.writeFile(TOPOLOGY_FILE, JSON.stringify(state.topology), () => {});
}

function setTopologyError(message) {
  state.lastTopologyError = { message, at: Date.now() };
}

function setDepartures(data) {
  state.departures = { ...data, fetchedAt: Date.now(), cacheProfile: profile() };
  state.lastDeparturesError = null;
  // Инвалидируем кеш расписания при каждом обновлении данных
  _scheduleCache.clear();
  _routeCache.clear();
  ensureDataDir();
  fs.writeFile(DEPARTURES_CACHE_FILE, JSON.stringify(state.departures), () => {});
}

function setDeparturesError(message) {
  state.lastDeparturesError = { message, at: Date.now() };
}

// Полный сброс данных при смене MTR-сервера: иначе до завершения нового
// опроса API продолжает отдавать станции/маршруты СТАРОГО сервера, и клиент
// «замораживал» старые списки (см. смену сервера в настройках).
function clearData() {
  state.topology = null;
  state.departures = null;
  state.lastTopologyError = null;
  state.lastDeparturesError = null;
  _scheduleCache.clear();
  _routeCache.clear();
}

function getTopology() {
  return state.topology;
}

function getDepartures() {
  return state.departures;
}

function getStatus() {
  return {
    topology: {
      fetchedAt: state.topology ? state.topology.fetchedAt : null,
      stationCount: state.topology ? state.topology.stations.length : 0,
      routeCount: state.topology ? state.topology.routes.length : 0,
      lastError: state.lastTopologyError,
    },
    departures: {
      fetchedAt: state.departures ? state.departures.fetchedAt : null,
      routeCount: state.departures ? state.departures.departures.length : 0,
      lastError: state.lastDeparturesError,
    },
  };
}

/**
 * Добавляет в журнал истории отклонений по одной строке на каждую
 * группу (маршрут + конкретный поезд/deviation), снятую во время опроса.
 * Используется потом для аналитики опозданий.
 */
function appendDelayHistory(rows) {
  if (!rows.length) return;
  ensureDataDir();
  const cacheProfile = profile();
  const lines = rows.map((r) => JSON.stringify({ ...r, cacheProfile })).join("\n") + "\n";
  fs.appendFile(DELAY_HISTORY_FILE, lines, (err) => {
    if (err) console.warn("Не удалось записать историю отклонений:", err.message);
  });
}

/**
 * Читает всю историю отклонений построчно, опционально фильтруя.
 * Возвращает Promise<Array<{ts, routeId, deviation}>>.
 */
async function readDelayHistory({ routeId, fromTs, toTs } = {}, selectedProfile = profile()) {
  if (!fs.existsSync(DELAY_HISTORY_FILE)) return [];

  const results = [];
  const rl = readline.createInterface({
    input: fs.createReadStream(DELAY_HISTORY_FILE),
    crlfDelay: Infinity,
  });

  for await (const line of rl) {
    if (!line.trim()) continue;
    let row;
    try {
      row = JSON.parse(line);
    } catch {
      continue;
    }
    if (selectedProfile !== null && row.cacheProfile !== selectedProfile) continue;
    if (routeId && row.routeId !== routeId) continue;
    if (fromTs && row.ts < fromTs) continue;
    if (toTs && row.ts > toTs) continue;
    results.push(row);
  }
  return results;
}

/**
 * Удаляет из файла истории записи старше DELAY_HISTORY_RETENTION_MS,
 * чтобы файл не рос бесконечно. Перезаписывает файл целиком —
 * нормально для локального однопользовательского приложения с
 * умеренным объёмом данных; вызывается редко (раз в час).
 */
async function pruneDelayHistory() {
  if (!fs.existsSync(DELAY_HISTORY_FILE)) return;
  const cutoff = Date.now() - config.DELAY_HISTORY_RETENTION_MS;
  const all = await readDelayHistory({}, null);
  const kept = all.filter((r) => r.ts >= cutoff);
  if (kept.length === all.length) return; // нечего удалять
  const lines = kept.map((r) => JSON.stringify(r)).join("\n") + (kept.length ? "\n" : "");
  fs.writeFile(DELAY_HISTORY_FILE, lines, (err) => {
    if (err) console.warn("Не удалось очистить историю отклонений:", err.message);
  });
}

// Кеш результатов buildStationSchedule/buildRouteGraph.
// Ключ: stationId или routeId. Значение: { result, departuresFetchedAt }.
// Инвалидируется когда departures обновляется.
const _scheduleCache = new Map();
const _routeCache = new Map();

function clearScheduleCache() {
  _scheduleCache.clear();
  _routeCache.clear();
}

function getScheduleCache(stationId, currentFetchedAt) {
  const c = _scheduleCache.get(stationId);
  if (!c) return null;
  if (c.departuresFetchedAt !== currentFetchedAt) return null;
  return c.result;
}
function setScheduleCache(stationId, result, departuresFetchedAt) {
  _scheduleCache.set(stationId, { result, departuresFetchedAt });
}
function getRouteCache(routeId, currentFetchedAt) {
  const c = _routeCache.get(routeId);
  if (!c) return null;
  if (c.departuresFetchedAt !== currentFetchedAt) return null;
  return c.result;
}
function setRouteCache(routeId, result, departuresFetchedAt) {
  _routeCache.set(routeId, { result, departuresFetchedAt });
}
// Очищаем кеш при обновлении departures
const _origSetDepartures = module.exports?.setDepartures;

module.exports = {
  loadFromDisk,
  clearData,
  setTopology,
  setTopologyError,
  setDepartures,
  setDeparturesError,
  getTopology,
  getDepartures,
  getStatus,
  appendDelayHistory,
  readDelayHistory,
  pruneDelayHistory,
  getScheduleCache,
  setScheduleCache,
  clearScheduleCache,
  getRouteCache,
  setRouteCache,
};
