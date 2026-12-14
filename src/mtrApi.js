const config = require("../config");

/**
 * Выполняет GET-запрос к MTR API и возвращает разобранный JSON.
 * Бросает исключение с понятным сообщением при сетевой ошибке или
 * неожиданном HTTP-статусе.
 */
async function getJson(pathName) {
  const url = `${config.BASE_URL}${pathName}`;
  let res;
  try {
    res = await fetch(url, {
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(10000),
    });
  } catch (err) {
    throw new Error(err.name === "TimeoutError" ? "Истекло время ожидания MTR API" : "Не удалось подключиться к MTR API");
  }

  if (!res.ok) {
    await res.body?.cancel();
    throw new Error(`MTR API вернул статус ${res.status}`);
  }

  try {
    return await res.json();
  } catch {
    throw new Error("Не удалось прочитать JSON из MTR API");
  }
}

/**
 * Топология сети: список станций и маршрутов.
 */
async function fetchStationsAndRoutes() {
  const json = await getJson(
    `/mtr/api/map/stations-and-routes?dimension=${config.DIMENSION}`
  );
  if (!Array.isArray(json?.data?.stations) || !Array.isArray(json?.data?.routes)) {
    throw new Error("Неожиданный формат ответа stations-and-routes");
  }
  return json.data; // { stations, routes, dimensions }
}

/**
 * Расписание отправлений по маршрутам (включая отклонения от графика).
 */
async function fetchDepartures() {
  const json = await getJson(
    `/mtr/api/map/departures?dimension=${config.DIMENSION}`
  );
  if (!Array.isArray(json?.data?.departures) || !json.data.departures.every(row =>
    Array.isArray(row?.departures) && row.departures.every(group => Array.isArray(group?.departures)))) {
    throw new Error("Неожиданный формат ответа departures");
  }
  return { currentTime: json.currentTime, ...json.data }; // { currentTime, cachedResponseTime, departures }
}

module.exports = { fetchStationsAndRoutes, fetchDepartures };
