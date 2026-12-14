const config = require("../config");
const mtrApi = require("./mtrApi");
const store = require("./store");

let generation = 0;
const pending = new Map();

function oncePerProfile(poll) {
  const started = generation;
  if (pending.get(poll)?.generation === started) return pending.get(poll).promise;
  const promise = poll(started).finally(() => {
    if (pending.get(poll)?.promise === promise) pending.delete(poll);
  });
  pending.set(poll, { generation: started, promise });
  return promise;
}

async function pollTopology(started) {
  try {
    const data = await mtrApi.fetchStationsAndRoutes();
    if (started !== generation) return;
    store.setTopology(data);
    console.log(
      `[topology] OK: ${data.stations.length} станций, ${data.routes.length} маршрутов`
    );
  } catch (err) {
    if (started !== generation) return;
    store.setTopologyError(err.message);
    console.error("[topology] Ошибка:", err.message);
  }
}

async function pollDepartures(started) {
  try {
    const data = await mtrApi.fetchDepartures();
    if (started !== generation) return;
    store.setDepartures(data);

    // Складываем снимок отклонений в историю для аналитики.
    // Одна строка = один маршрут + одна группа поезда (deviation) на этот опрос.
    const ts = Date.now();
    const rows = [];
    for (const entry of data.departures) {
      for (const group of entry.departures) {
        rows.push({
          ts,
          routeId: entry.id,
          deviation: group.deviation,
          // берём ближайшее отправление группы как метку для отладки/контекста
          sampleDeparture: group.departures[0] ?? null,
        });
      }
    }
    store.appendDelayHistory(rows);

    console.log(
      `[departures] OK: расписание по ${data.departures.length} маршрутам ` +
        `(${rows.length} записей отклонений)`
    );
  } catch (err) {
    if (started !== generation) return;
    store.setDeparturesError(err.message);
    console.error("[departures] Ошибка:", err.message);
  }
}

function start() {
  store.loadFromDisk();

  // Первый опрос — сразу при старте, не дожидаясь интервала.
  oncePerProfile(pollTopology);
  oncePerProfile(pollDepartures);

  setInterval(() => oncePerProfile(pollTopology), config.TOPOLOGY_POLL_MS);
  setInterval(() => oncePerProfile(pollDepartures), config.DEPARTURES_POLL_MS);
  setInterval(() => {
    const { topology, departures } = store.getStatus();
    if (topology.lastError) oncePerProfile(pollTopology);
    if (departures.lastError) oncePerProfile(pollDepartures);
  }, 15000);

  // Раз в час подчищаем старую историю отклонений.
  setInterval(() => store.pruneDelayHistory(), 60 * 60 * 1000);
}

// Немедленный переопрос при смене URL сервера. Сначала СБРАСЫВАЕМ старые
// данные (иначе API до завершения нового опроса продолжает отдавать станции
// и маршруты прежнего сервера), затем дожидаемся первого опроса нового —
// вызывающая сторона (POST /api/server-url) ждёт этот промис, чтобы клиент
// перезагружал списки уже с готовыми данными нового сервера.
async function restart() {
  console.log("[poller] Перезапуск после смены URL сервера...");
  generation++;
  store.clearData();
  await Promise.all([oncePerProfile(pollTopology), oncePerProfile(pollDepartures)]);
}

module.exports = { start, restart };
