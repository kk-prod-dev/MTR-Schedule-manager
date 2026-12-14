// ============================================================
// NetworkScheme — редактор схемы сети (вкладка «Редактор» → «Схема сети»)
// ============================================================
// Модель и отрисовка — в schemeCore.js (общие с map.html, страницей
// просмотра опубликованной схемы). Здесь: интерфейс редактора, построение
// схемы из данных MTR со слиянием, живые данные, экспорт и публикация.
//
// Связь с app.js — как у BoardEditor: getPersistedState()/
// applyPersistedState() кладут проект в общий prefs.json; для перехода к
// расписанию станции / карточке маршрута используются глобальные
// gotoStationSchedule() и openRouteModal() из app.js.
//
// Построение из MTR (buildFromMtr):
//  - маршрут + его обратный = одна линия; укороченные варианты (те же цвет
//    и номер, станции — непрерывный кусок более длинного маршрута)
//    вливаются в длинный;
//  - станции раскладываются по мировым координатам (x/z), масштаб
//    подбирается так, чтобы медианный перегон ≈ 3 клетки сетки; позиции
//    привязаны к сетке, совпадения разводятся по спирали;
//  - перегоны не под 0/45/90° получают один излом, выбранный ОДИН раз на
//    пару станций — линии на общем перегоне идут одной трассой;
//  - станция, в которой линия поворачивает, сдвигается на прямой участок,
//    излом остаётся на старом месте (slideOffBends);
//  - линии на общих перегонах разводятся offset'ом (он считается от
//    направления полилинии, поэтому сравнивается offset × направление);
//  - станции MTR с connections → пересадки.
// Слияние: объекты MTR помечены префиксом id (mtr-line-/mtr-st-/mtr-tr-).
// Повторное построение сохраняет позиции/стили/переименования, добавляет
// новое, удаляет исчезнувшее из выборки; нарисованное вручную не трогает.

const NetworkScheme = (function () {
  const P_LINE = "mtr-line-", P_ST = "mtr-st-", P_TR = "mtr-tr-";
  const DEFAULT_TYPES = ["train_metro", "train_sbahn", "train_light_rail", "train_tram"];
  const SPACING_CELLS = 3;
  // «Мин. расстояние» между станциями, клеток (0 — без ограничения)
  const MIN_GAPS = [0, 2, 3, 4, 5, 6];
  const SAVE_DELAY = 1500;
  const HISTORY_LIMIT = 60;
  const LIVE_REFRESH_MS = 90000;
  const PALETTE = ["#e11d48", "#2563eb", "#16a34a", "#f59e0b", "#9333ea", "#0891b2", "#ea580c", "#4b5563"];
  // Пауза перед отправкой правок во вкладку браузера (map.html#v=…)
  const VIEW_PUSH_DELAY = 600;

  const C = () => window.SchemeCore;
  let project = null;
  // alignTol — допуск выравнивания перегонов при построении, градусы (0 = выкл)
  let ui = { mode: "timetable", types: null, live: false, alignTol: 15, compress: 5, minGap: 0, customIcons: [], joinVertices: true };
  // что ставит инструмент «Значок»: категория, вариант, плашка, цвет или свой рисунок
  const iconPick = { icon: "park", variant: 0, plate: "circle", plateColor: "", fill: "", img: "" };
  const ICON_PX = 512, ICON_LIB_MAX = 30;
  let schemeData = null, schemeDataServer = null;
  let initialized = false;
  const el = {};

  // Редактор
  let tool = "select";
  let sel = null;            // { kind: "station"|"line"|"transfer"|"legend", id } | { kind: "node", x, y }
  let drawing = null;        // { points: [] } — инструмент «линия»
  let transferFirst = null;  // id станции — инструмент «пересадка»
  let drag = null;
  let hoverPt = null;
  const NODE_HOVER_PX = 48; // радиус (экранные px), в котором показываются общие углы
  let nodeHover = null;     // курсор в мировых координатах (только режим «выделение»)
  let nodeKey = "";         // набор углов, с которым нарисован оверлей
  let undoStack = [], redoStack = [];
  let saveTimer = null;
  let liveData = null, liveTimer = null;
  let schemes = [];          // [{ id, name, project, types }] — несколько схем
  let activeId = null;
  let group = null;          // { stations:Set, nodes:Set<ключ позиции>, shapes:Set } — выделение рамкой
  let styleClip = null;      // скопированный стиль { kind, props }
  let shapeClip = null;
  let marquee = null;        // { x0, y0, x1, y1, add }
  let guides = [];           // направляющие привязки при перетаскивании [{ x1, y1, x2, y2 }]
  let lastDrawn = null;      // результат последнего C().render (позиции подписей)
  // инструмент «Рельеф»: активный слой, ластик, диаметр кисти в клетках
  const terrainPick = { layerId: null, erase: false, size: 2 };
  let terrainRaf = 0;

  function tt(key, vars) { return typeof t === "function" ? t(key, vars) : key; }
  const isMtr = (id, p) => typeof id === "string" && id.startsWith(p);
  const visible = () => !!(el.scheme && el.scheme.offsetParent !== null);
  const snap = (v) => Math.round(v / project.grid) * project.grid;

  // ------------------------------------------------------------
  // Построение из MTR (чистые функции)
  // ------------------------------------------------------------
  function splitName(raw) {
    const s = String(raw || "").trim();
    let parts = s.split("|").map((x) => x.trim()).filter(Boolean);
    if (parts.length < 2) parts = s.split(/\s+\/\s+/).map((x) => x.trim()).filter(Boolean);
    return { name: parts[0] || s, sub: parts.slice(1).join(" ") };
  }

  function containsPath(big, small) {
    const s = "," + small.join(",") + ",";
    return ("," + big.join(",") + ",").includes(s) || ("," + [...big].reverse().join(",") + ",").includes(s);
  }

  // Маршрут с номером вливается в линию с тем же номером и типом, если его
  // станции — непрерывный кусок её пути (обратное направление без
  // reverseRouteId, укороченный вариант); цвет при этом не важен. Без номера —
  // как раньше, только при совпадении цвета. first — первый по порядку MTR
  // маршрут линии: цвет и название берутся из него
  function groupRoutes(routes, types) {
    const order = new Map(routes.map((r, i) => [r.id, i]));
    const sel = routes.filter((r) => types.has(r.type) && r.stationIds.length >= 2);
    const selIds = new Set(sel.map((r) => r.id));
    sel.sort((a, b) => b.stationIds.length - a.stationIds.length || (a.id < b.id ? -1 : 1));
    const groups = [];
    const used = new Set();
    for (const r of sel) {
      if (used.has(r.id)) continue;
      used.add(r.id);
      const ids = [r.id];
      if (r.reverseRouteId && selIds.has(r.reverseRouteId) && !used.has(r.reverseRouteId)) {
        used.add(r.reverseRouteId);
        ids.push(r.reverseRouteId);
      }
      const host = groups.find((g) => (g.main.number || "") === (r.number || "") && g.main.type === r.type
        && (r.number || g.main.color === r.color) && containsPath(g.main.stationIds, r.stationIds));
      if (host) { host.routeIds.push(...ids); continue; }
      groups.push({ main: r, routeIds: ids });
    }
    const byId = new Map(sel.map((r) => [r.id, r]));
    for (const g of groups) {
      g.first = g.routeIds.map((id) => byId.get(id)).sort((a, b) => order.get(a.id) - order.get(b.id))[0];
    }
    return groups;
  }

  // Ключ «одинакового номера»: такие линии (ветки, которые одной
  // полилинией не нарисовать) объединяются группой — одна полоса, общий цвет
  const numberKey = (r) => (r.number ? r.type + "|" + r.number : "");

  // Шаг между станциями в клетках: 3, а для плотных сетей больше — чтобы
  // типичный широкий пучок (90-й перцентиль числа линий на перегоне)
  // помещался между станциями вместе со значками. Иначе у автобусов (9–14
  // линий в коридоре) пучок шире перегона и значки/подписи слипаются.
  function spacingCells(groups, grid, style) {
    const cnt = new Map();
    for (const g of groups) {
      for (const [a, b] of hopsOf(g.fullIds || g.main.stationIds)) {
        const k = hopKey(a, b);
        cnt.set(k, (cnt.get(k) || 0) + 1);
      }
    }
    const v = [...cnt.values()].sort((a, b) => a - b);
    if (!v.length) return SPACING_CELLS;
    const p90 = v[Math.floor(v.length * 0.9)];
    const bundle = p90 * ((style.lineWidth || 6) + (style.laneGap == null ? 1.5 : style.laneGap));
    return Math.max(SPACING_CELLS, Math.min(8, Math.ceil((bundle * 1.2) / grid)));
  }

  function computeMeta(groups, stById, grid, style, minGap) {
    const ds = [];
    let sx = 0, sz = 0, n = 0;
    const seen = new Set();
    for (const g of groups) {
      const ids = g.main.stationIds;
      for (let i = 0; i < ids.length; i++) {
        const s = stById.get(ids[i]);
        if (!s) continue;
        if (!seen.has(s.id)) { seen.add(s.id); sx += s.x; sz += s.z; n++; }
        const p = i > 0 ? stById.get(ids[i - 1]) : null;
        if (p) { const d = Math.hypot(s.x - p.x, s.z - p.z); if (d > 0) ds.push(d); }
      }
    }
    ds.sort((a, b) => a - b);
    const median = ds.length ? ds[Math.floor(ds.length / 2)] : 100;
    // при заданном минимальном расстоянии типичный перегон — на клетку
    // длиннее него: иначе станции расталкиваются по спирали далеко от своих
    // мест, а станцию в изломе некуда сдвинуть на прямой участок
    const cells = Math.max(spacingCells(groups, grid, style || {}), minGap > 1 ? minGap + 1 : 0);
    return { scale: (cells * grid) / median, cx: n ? sx / n : 0, cz: n ? sz / n : 0, grid };
  }

  const pkey = (p) => p.x + "," + p.y;

  // Можно ли поставить станцию в клетку c: клетка не занята и (если задано
  // минимальное расстояние occ.minGap) ближе minGap клеток по каждой оси нет
  // другой станции. occ — Set занятых клеток; occ.pos/occ.grid/occ.minGap
  // задаёт buildFromMtr, self — id двигаемой станции
  function cellFree(occ, c, self) {
    if (occ.has(pkey(c))) return false;
    if (!(occ.minGap > 1) || !occ.pos) return true;
    const lim = (occ.minGap - 0.5) * occ.grid;
    for (const [id, q] of occ.pos) {
      if (id === self || id[0] === "~") continue;
      if (Math.abs(q.x - c.x) < lim && Math.abs(q.y - c.y) < lim) return false;
    }
    return true;
  }

  function placeFree(raw, grid, occ, self) {
    const sn = (v) => Math.round(v / grid) * grid;
    const base = { x: sn(raw.x), y: sn(raw.y) };
    if (cellFree(occ, base, self)) return base;
    for (let r = 1; r <= 12; r++) {
      let best = null, bestD = Infinity;
      for (let dx = -r; dx <= r; dx++) {
        for (let dy = -r; dy <= r; dy++) {
          if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
          const c = { x: base.x + dx * grid, y: base.y + dy * grid };
          if (!cellFree(occ, c, self)) continue;
          const d = Math.hypot(c.x - raw.x, c.y - raw.y);
          if (d < bestD) { bestD = d; best = c; }
        }
      }
      if (best) return best;
    }
    return base;
  }

  // Узлы сетки строго между p и q на октилинейном отрезке (без концов);
  // не по сетке / не октилинейно — пусто
  function gridCellsBetween(p, q, grid) {
    const dx = q.x - p.x, dy = q.y - p.y;
    if (dx && dy && Math.abs(dx) !== Math.abs(dy)) return [];
    const steps = Math.max(Math.abs(dx), Math.abs(dy)) / grid;
    if (!Number.isInteger(steps)) return [];
    const out = [];
    for (let k = 1; k < steps; k++) out.push({ x: p.x + (dx / steps) * k, y: p.y + (dy / steps) * k });
    return out;
  }
  function hopElbows(a, b) {
    const dx = b.x - a.x, dy = b.y - a.y;
    if (!dx || !dy || Math.abs(dx) === Math.abs(dy)) return [];
    const m = Math.min(Math.abs(dx), Math.abs(dy)), sx = Math.sign(dx), sy = Math.sign(dy);
    return [{ x: a.x + sx * m, y: a.y + sy * m }, { x: b.x - sx * m, y: b.y - sy * m }];
  }

  // Варианты трассы — списки промежуточных узлов, включая излом.
  function hopRoutes(a, b, grid) {
    const elbows = hopElbows(a, b);
    if (!elbows.length) return [gridCellsBetween(a, b, grid)];
    return elbows.map((e) => [...gridCellsBetween(a, e, grid), e, ...gridCellsBetween(e, b, grid)]);
  }

  const direction = (dx, dy) => Math.atan2(dy, dx);
  const angleBetween = (a, b) => {
    const diff = Math.abs(a - b);
    return Math.min(diff, 2 * Math.PI - diff);
  };
  const turnCost = (a, b, original = Math.PI / 4) => {
    const steps = Math.round(angleBetween(a, b) / (Math.PI / 4));
    // Возврат по входящему отрезку допустим у реального разворота маршрута.
    if (original >= 3 * Math.PI / 4) return steps === 4 ? 12 : steps * 3;
    return [0, 3, 8, 24, 1000][steps] * (original <= Math.PI / 8 ? 2 : 1);
  };
  function worldTurn(a, b, c, stations) {
    const p = stations.get(a), q = stations.get(b), r = stations.get(c);
    if (!p || !q || !r || a === b || b === c) return undefined;
    if ((p.x === q.x && p.z === q.z) || (q.x === r.x && q.z === r.z)) return undefined;
    return angleBetween(direction(q.x - p.x, q.z - p.z), direction(r.x - q.x, r.z - q.z));
  }

  // Общий перегон получает один изгиб, оценённый по подходам всех линий.
  function chooseElbows(seqs, pos, occ, grid, stations) {
    const hops = new Map();
    const dirs = (a, b, e) => [
      direction((e || b).x - a.x, (e || b).y - a.y),
      direction(b.x - (e || a).x, b.y - (e || a).y),
    ];
    for (const ids of seqs) {
      for (const [from, to] of hopsOf(ids)) {
        const key = hopKey(from, to);
        if (hops.has(key)) continue;
        const [a, b] = [pos.get(from < to ? from : to), pos.get(from < to ? to : from)];
        const elbows = hopElbows(a, b);
        const routes = hopRoutes(a, b, grid);
        const options = routes.map((cells, i) => {
          const elbow = elbows[i];
          return { elbow, forward: dirs(a, b, elbow), reverse: dirs(b, a, elbow),
            cost: 10 * cells.filter((q) => occ.has(pkey(q))).length };
        });
        hops.set(key, { options, index: options.length > 1 && options[1].cost < options[0].cost ? 1 : 0, turns: [] });
      }
    }
    for (const ids of seqs) {
      for (let i = 1; i < ids.length - 1; i++) {
        const [a, b, c] = [ids[i - 1], ids[i], ids[i + 1]];
        const inHop = hops.get(hopKey(a, b)), outHop = hops.get(hopKey(b, c));
        if (!inHop || !outHop || inHop === outHop) continue;
        const original = worldTurn(a, b, c, stations);
        const cost = () => turnCost(
          inHop.options[inHop.index][a < b ? "forward" : "reverse"][1],
          outHop.options[outHop.index][b < c ? "forward" : "reverse"][0],
          original,
        );
        inHop.turns.push(cost);
        outHop.turns.push(cost);
      }
    }
    for (let pass = 0; pass < 4; pass++) {
      let changed = false;
      for (const hop of hops.values()) {
        if (hop.options.length < 2) continue;
        const score = () => hop.options[hop.index].cost + hop.turns.reduce((sum, cost) => sum + cost(), 0);
        const before = score();
        hop.index = 1 - hop.index;
        if (score() < before) changed = true;
        else hop.index = 1 - hop.index;
      }
      if (!changed) break;
    }
    return new Map([...hops].flatMap(([key, hop]) => {
      const { elbow } = hop.options[hop.index];
      return elbow ? [[key, elbow]] : [];
    }));
  }

  // via: hopKey -> точки трассы перегона, заданные заранее (от станции с
  // меньшим id); так slideOffBends оставляет излом там, откуда ушла станция
  function buildPath(ids, pos, occ, elbows, grid, via) {
    const pts = [];
    let prevDir = null;
    // излом, у которого трасса проходит через чужую станцию, — хуже
    const through = (a, e, b) => [...gridCellsBetween(a, e, grid), e, ...gridCellsBetween(e, b, grid)]
      .filter((q) => occ.has(pkey(q))).length;
    for (let i = 0; i < ids.length; i++) {
      const b = pos.get(ids[i]);
      if (!b) continue;
      if (!pts.length) { pts.push(b); continue; }
      const a = pts[pts.length - 1];
      const dx = b.x - a.x, dy = b.y - a.y;
      if (!dx && !dy) continue;
      const fixed = via && via.get(hopKey(ids[i - 1], ids[i]));
      if (fixed && fixed.length) {
        const list = ids[i - 1] < ids[i] ? fixed : fixed.slice().reverse();
        for (const q of list) pts.push({ x: q.x, y: q.y });
        const e = list[list.length - 1];
        prevDir = direction(b.x - e.x, b.y - e.y);
      } else if (dx && dy && Math.abs(dx) !== Math.abs(dy)) {
        const segKey = [ids[i - 1], ids[i]].sort().join("|");
        let e = elbows.get(segKey);
        if (!e) {
          const [eDiag, eStraight] = hopElbows(a, b);
          // и дальше: если следующий перегон ровный, в станцию лучше
          // приходить в его направлении — иначе станция окажется в изломе
          const c2 = i + 1 < ids.length ? pos.get(ids[i + 1]) : null;
          const ox = c2 && c2.x - b.x, oy = c2 && c2.y - b.y;
          const nextDir = c2 && (ox || oy) && (!ox || !oy || Math.abs(ox) === Math.abs(oy)) ? direction(ox, oy) : null;
          const score = (c) => through(a, c, b) * 10
            + (prevDir === null ? 0 : turnCost(prevDir, direction(c.x - a.x, c.y - a.y)))
            + (nextDir === null ? 0 : turnCost(direction(b.x - c.x, b.y - c.y), nextDir));
          e = score(eDiag) < score(eStraight) ? eDiag : eStraight;
          elbows.set(segKey, e);
        }
        pts.push({ x: e.x, y: e.y });
        prevDir = direction(b.x - e.x, b.y - e.y);
      } else {
        prevDir = direction(dx, dy);
      }
      pts.push(b);
    }
    // лишние точки на прямой убираем, но вершины в станциях оставляем —
    // перетаскивание станции двигает именно совпадающие с ней вершины
    const stationKeys = new Set(ids.map((id) => pos.get(id)).filter(Boolean).map(pkey));
    const out = [];
    for (const p of pts) {
      if (out.length && out[out.length - 1].x === p.x && out[out.length - 1].y === p.y) continue;
      if (out.length >= 2) {
        const a = out[out.length - 2], m = out[out.length - 1];
        if (!stationKeys.has(pkey(m)) && (m.x - a.x) * (p.y - m.y) === (m.y - a.y) * (p.x - m.x)
          && Math.sign(m.x - a.x) === Math.sign(p.x - m.x) && Math.sign(m.y - a.y) === Math.sign(p.y - m.y)) {
          out[out.length - 1] = { x: p.x, y: p.y };
          continue;
        }
      }
      out.push({ x: p.x, y: p.y });
    }
    return out;
  }

  /**
   * Станция не должна стоять в изломе: на повороте линия идёт дугой, и
   * значок оказывается на кривой. Если хоть одна линия поворачивает в
   * станции, станция сдвигается вдоль общего для всех её линий плеча на
   * k клеток (сколько нужно, чтобы дуга самой широкой полосы пучка не
   * доставала до значка, но не ближе клетки к следующей вершине), а излом
   * остаётся на старом месте — внутри функции это узел "~<id станции>" в
   * последовательности линий (полосам его потом даёт withJunctions).
   * Двигаются только новые станции; клетка-излом остаётся занятой, чтобы
   * туда не встала другая станция. Возвращает пути групп (fixed[i] — путь,
   * который уже задан и не перестраивается).
   */
  function slideOffBends(groups, fixed, pos, occ, movable, grid, style, stations) {
    const via = new Map();
    const idsOf = groups.map((gr) => gr.fullIds.filter((id) => pos.has(id)).filter((id, i, arr) => i === 0 || id !== arr[i - 1]));
    const elbows = chooseElbows(idsOf.filter((_, gi) => !fixed[gi]), pos, occ, grid, stations);
    const build = (gi) => buildPath(idsOf[gi], pos, occ, elbows, grid, via);
    const paths = groups.map((_, gi) => fixed[gi] || build(gi));
    const byStation = new Map();
    groups.forEach((_, gi) => {
      if (fixed[gi]) return;
      for (const id of new Set(idsOf[gi])) {
        if (!movable.has(id)) continue;
        if (!byStation.has(id)) byStation.set(id, []);
        byStation.get(id).push(gi);
      }
    });
    // индексы точек пути, в которых стоят станции ids (−1 — не нашли)
    const stationIdx = (pts, ids) => {
      const out = [];
      let k = 0;
      for (const id of ids) {
        const p = pos.get(id);
        while (k < pts.length && (pts[k].x !== p.x || pts[k].y !== p.y)) k++;
        out.push(k < pts.length ? k : -1);
        if (k >= pts.length) k = 0;
      }
      return out;
    };
    const onSeg = (p, a, b) => (b.x - a.x) * (p.y - a.y) === (b.y - a.y) * (p.x - a.x)
      && p.x >= Math.min(a.x, b.x) && p.x <= Math.max(a.x, b.x) && p.y >= Math.min(a.y, b.y) && p.y <= Math.max(a.y, b.y);
    const lw = style.lineWidth, step = lw + style.laneGap;
    const order = [...byStation.keys()].sort((a, b) => byStation.get(b).length - byStation.get(a).length);
    for (const sid of order) {
      const gis = byStation.get(sid);
      const p0 = pos.get(sid);
      const occs = [];
      let broken = false;
      for (const gi of gis) {
        const pts = paths[gi], ids = idsOf[gi], sIdx = stationIdx(pts, ids);
        ids.forEach((id, j) => {
          if (id !== sid) return;
          const k = sIdx[j];
          if (k < 0) { broken = true; return; }
          const arms = [];
          for (const [nj, nk] of [[j - 1, k - 1], [j + 1, k + 1]]) {
            if (nj < 0 || nj >= ids.length) continue;
            const q = pts[nk], end = sIdx[nj];
            if (!q || end < 0) { broken = true; continue; }
            const between = nj < j ? pts.slice(end + 1, k).reverse() : pts.slice(k + 1, end);
            arms.push({ dx: Math.sign(q.x - p0.x), dy: Math.sign(q.y - p0.y), len: Math.max(Math.abs(q.x - p0.x), Math.abs(q.y - p0.y)) / grid, nb: ids[nj], before: nj < j, between });
          }
          occs.push({ gi, j, arms });
        });
      }
      if (broken || !occs.length) continue;
      // поворот = два плеча не на одной прямой; разворот назад не трогаем
      let turn = 0;
      for (const { arms } of occs) {
        if (arms.length < 2) continue;
        const [a, b] = arms;
        if (a.dx === b.dx && a.dy === b.dy) { turn = -1; break; }
        if (a.dx === -b.dx && a.dy === -b.dy) continue;
        const ang = Math.acos(Math.max(-1, Math.min(1, -(a.dx * b.dx + a.dy * b.dy) / Math.hypot(a.dx, a.dy) / Math.hypot(b.dx, b.dy))));
        turn = Math.max(turn, ang);
      }
      if (turn <= 0) continue;
      // сколько пикселей нужно от значка до излома: внутренняя полоса пучка
      // поворачивает раньше на off·tan(θ/2), затем дуга радиуса R, затем
      // половина значка
      const maxOff = ((gis.length - 1) / 2) * step + lw / 2;
      const needPx = maxOff * Math.tan(turn / 2) + style.cornerRadius + lw;
      let best = null;
      for (let ux = -1; ux <= 1; ux++) {
        for (let uy = -1; uy <= 1; uy++) {
          if (!ux && !uy) continue;
          let minLen = Infinity;
          for (const { arms } of occs) {
            const a = arms.find((x) => x.dx === ux && x.dy === uy);
            minLen = a ? Math.min(minLen, a.len) : -1;
            if (minLen < 0) break;
          }
          // до следующей вершины плеча остаётся не меньше половины его
          // длины — иначе станция прилипает к соседней
          const maxK = Math.floor(minLen) - Math.max(1, Math.ceil(minLen / 2));
          if (maxK < 1) continue;
          const cell = grid * Math.hypot(ux, uy);
          const k = Math.min(maxK, Math.max(1, Math.ceil(needPx / cell)));
          const np = { x: p0.x + ux * k * grid, y: p0.y + uy * k * grid };
          if (!cellFree(occ, np, sid)) continue;
          // в новой клетке не должно быть чужих линий
          const foreign = paths.some((pts, gi) => !gis.includes(gi) && pts.some((q, i) => i > 0 && onSeg(np, pts[i - 1], q)));
          if (foreign) continue;
          const score = Math.min(k * cell, needPx) * 100 + minLen;
          if (!best || score > best.score) best = { ux, uy, np, score };
        }
      }
      if (!best) continue;
      // плечо вдоль сдвига сохраняет свою трассу; остальные плечи идут
      // станция → излом (прямо) → прежняя трасса до соседа
      const vid = "~" + sid;
      const ins = new Map(); // gi -> индексы вставки излома
      for (const { gi, j, arms } of occs) {
        for (const a of arms) {
          const setVia = (x, list) => via.set(hopKey(x, a.nb), x < a.nb ? list : list.slice().reverse());
          if (a.dx === best.ux && a.dy === best.uy) { setVia(sid, a.between); continue; }
          setVia(vid, a.between);
          if (!ins.has(gi)) ins.set(gi, []);
          ins.get(gi).push(a.before ? j : j + 1);
        }
      }
      for (const [gi, at] of ins) at.sort((a, b) => b - a).forEach((k) => idsOf[gi].splice(k, 0, vid));
      // старая клетка остаётся занятой изломом
      pos.set(vid, p0);
      pos.set(sid, best.np);
      occ.add(pkey(best.np));
      for (const gi of gis) paths[gi] = build(gi);
    }
    for (const id of [...pos.keys()]) if (id[0] === "~") pos.delete(id);
    return paths;
  }

  /**
   * Последовательность узлов линии для assignLanes: станции плюс
   * вершины-развилки — не станция, но линии через неё уходят в разные
   * стороны (излом, с которого slideOffBends увёл станцию). Отрезок до
   * развилки общий для всех этих линий, и пучок на нём должен быть один;
   * если считать его частью разных перегонов, полосы на нём наложатся.
   * Выводится из геометрии, поэтому пересборка с сохранёнными точками
   * даёт те же полосы. Развилки добавляются в pos как "~x,y".
   */
  // Отрезки разных линий, совпадающие на части длины (изгиб одной линии
  // лежит на прямом отрезке другой): полосы считаются по перегонам, и такие
  // куски были бы РАЗНЫМИ перегонами на одной трассе — линия рисовалась
  // посреди чужого пучка, пересекая его. Чужая вершина, от которой линии
  // идут вместе, вставляется в отрезок (через ins — со сдвигом lanes), и
  // withJunctions делает её развилкой
  function splitOverlaps(lines, ins) {
    const onSeg = (p, a, b) => (b.x - a.x) * (p.y - a.y) === (b.y - a.y) * (p.x - a.x)
      && Math.min(a.x, b.x) <= p.x && p.x <= Math.max(a.x, b.x) && Math.min(a.y, b.y) <= p.y && p.y <= Math.max(a.y, b.y)
      && !(p.x === a.x && p.y === a.y) && !(p.x === b.x && p.y === b.y);
    const par = (a, b, c, d) => (b.x - a.x) * (d.y - c.y) === (b.y - a.y) * (d.x - c.x);
    for (let pass = 0; pass < 4; pass++) {
      let changed = false;
      for (const l of lines) {
        for (let i = 0; i + 1 < l.points.length; i++) {
          const a = l.points[i], b = l.points[i + 1];
          let hit = null;
          for (const o of lines) {
            if (o === l) continue;
            for (let j = 0; j < o.points.length && !hit; j++) {
              const v = o.points[j];
              if (!onSeg(v, a, b)) continue;
              // совпадение, а не просто пересечение: соседний отрезок o
              // идёт вдоль a→b
              const nb = [o.points[j - 1], o.points[j + 1]].filter(Boolean);
              if (nb.some((q) => par(a, b, v, q) && (q.x !== v.x || q.y !== v.y))) hit = v;
            }
            if (hit) break;
          }
          if (hit) { ins(l, i + 1, { x: hit.x, y: hit.y }); changed = true; }
        }
      }
      if (!changed) break;
    }
  }

  function withJunctions(lines, stationIds, pos) {
    const stKeys = new Set(stationIds.map((id) => pos.get(id)).filter(Boolean).map(pkey));
    const dir = (v, q) => Math.sign(q.x - v.x) + ":" + Math.sign(q.y - v.y);
    const arms = new Map();
    for (const l of lines) {
      for (let i = 1; i + 1 < l.points.length; i++) {
        const v = l.points[i], k = pkey(v);
        if (stKeys.has(k)) continue;
        if (!arms.has(k)) arms.set(k, new Set());
        arms.get(k).add([dir(v, l.points[i - 1]), dir(v, l.points[i + 1])].sort().join("|"));
      }
    }
    const junction = new Set([...arms].filter(([, s]) => s.size > 1).map(([k]) => k));
    for (const l of lines) {
      const ids = l._fullIds.filter((id) => pos.has(id)).filter((id, i, arr) => i === 0 || id !== arr[i - 1]);
      const out = [];
      let k = 0, ok = true;
      for (const id of ids) {
        const p = pos.get(id);
        const from = k;
        while (k < l.points.length && (l.points[k].x !== p.x || l.points[k].y !== p.y)) k++;
        if (k >= l.points.length) { ok = false; break; }
        if (out.length) {
          for (let i = from + 1; i < k; i++) {
            const q = l.points[i], key = pkey(q);
            if (!junction.has(key)) continue;
            pos.set("~" + key, { x: q.x, y: q.y });
            out.push("~" + key);
          }
        }
        out.push(id);
      }
      if (ok) l._fullIds = out;
    }
  }

  // Перегоны линии: пары соседних РАЗНЫХ станций по порядку
  function hopsOf(ids) {
    const out = [];
    for (let i = 1; i < ids.length; i++) if (ids[i] !== ids[i - 1]) out.push([ids[i - 1], ids[i]]);
    return out;
  }
  const hopKey = (a, b) => (a < b ? a + "|" + b : b + "|" + a);

  // Ближайшее октилинейное направление и отклонение от него (радианы)
  function octi(dx, dy) {
    const ang = Math.atan2(dy, dx);
    const k = Math.round(ang / (Math.PI / 4));
    return { ang: k * Math.PI / 4, dev: Math.abs(ang - k * Math.PI / 4) };
  }

  /**
   * Выпрямление: перегоны, отклонённые от 0/45/90° не больше чем на tolDeg,
   * подтягиваются до ровных (итеративно, ошибка делится между концами;
   * закреплённые станции не двигаются). Работает в «сырых» координатах,
   * до привязки к сетке. Возвращает множество выравниваемых перегонов.
   */
  function straighten(raw, hops, locked, tolDeg) {
    const alignable = new Set();
    if (!tolDeg) return alignable;
    const tol = (tolDeg * Math.PI) / 180;
    for (const [a, b] of hops) {
      const pa = raw.get(a), pb = raw.get(b);
      if (octi(pb.x - pa.x, pb.y - pa.y).dev <= tol) alignable.add(hopKey(a, b));
    }
    for (let pass = 0; pass < 40; pass++) {
      for (const [a, b] of hops) {
        if (!alignable.has(hopKey(a, b))) continue;
        const ma = locked.has(a) ? 0 : 1, mb = locked.has(b) ? 0 : 1;
        if (!ma && !mb) continue;
        const pa = raw.get(a), pb = raw.get(b);
        const dx = pb.x - pa.x, dy = pb.y - pa.y;
        if (!dx && !dy) continue;
        const { ang } = octi(dx, dy);
        const ux = Math.cos(ang), uy = Math.sin(ang);
        const proj = dx * ux + dy * uy;
        const ex = dx - ux * proj, ey = dy - uy * proj; // поперечная ошибка
        const wa = ma / (ma + mb), wb = mb / (ma + mb);
        pa.x += ex * wa; pa.y += ey * wa;
        pb.x -= ex * wb; pb.y -= ey * wb;
      }
    }
    return alignable;
  }

  // После привязки к сетке ровный перегон может съехать на клетку —
  // двигаем новые станции на соседние клетки, пока растёт число ровных
  function gridAlign(pos, hops, alignable, movable, occ, grid) {
    const adj = new Map();
    for (const [a, b] of hops) {
      if (!alignable.has(hopKey(a, b))) continue;
      if (!adj.has(a)) adj.set(a, []);
      if (!adj.has(b)) adj.set(b, []);
      adj.get(a).push(b);
      adj.get(b).push(a);
    }
    const exact = (p, q) => { const dx = q.x - p.x, dy = q.y - p.y; return (dx || dy) && (!dx || !dy || Math.abs(dx) === Math.abs(dy)); };
    const score = (id, p) => adj.get(id).reduce((s, o) => s + (exact(p, pos.get(o)) ? 1 : 0), 0);
    for (let pass = 0; pass < 8; pass++) {
      let changed = false;
      for (const id of movable) {
        if (!adj.has(id)) continue;
        const cur = pos.get(id);
        let best = cur, bestS = score(id, cur);
        for (let dx = -1; dx <= 1; dx++) {
          for (let dy = -1; dy <= 1; dy++) {
            if (!dx && !dy) continue;
            const c = { x: cur.x + dx * grid, y: cur.y + dy * grid };
            if (!cellFree(occ, c, id)) continue;
            const s = score(id, c);
            if (s > bestS) { best = c; bestS = s; }
          }
        }
        if (best !== cur) {
          occ.delete(pkey(cur));
          occ.add(pkey(best));
          pos.set(id, best);
          changed = true;
        }
      }
      if (!changed) break;
    }
  }

  /**
   * Перегон, трасса которого проходит через узел с чужой станцией, рисуется
   * «сквозь» неё — выглядит как остановка, которой нет, или как линия поверх
   * значка. Такие узлы разводим: новые станции (концы перегона или та, что
   * на пути) сдвигаются на соседнюю свободную клетку, если это уменьшает
   * число проходов сквозь станции, не ломая ровные перегоны. Перегон с
   * изломом засчитывается по лучшему из двух вариантов (buildPath потом
   * выберет именно его).
   */
  function untangle(pos, hops, alignable, movable, occ, grid) {
    const at = new Map();
    for (const [id, p] of pos) at.set(pkey(p), id);
    const hopCost = (a, b) => {
      const pa = pos.get(a), pb = pos.get(b);
      let best = Infinity;
      for (const r of hopRoutes(pa, pb, grid)) {
        let n = 0;
        for (const q of r) { const k = pkey(q); if (occ.has(k) && at.get(k) !== a && at.get(k) !== b) n++; }
        best = Math.min(best, n);
      }
      return best;
    };
    const exact = (p, q) => { const dx = q.x - p.x, dy = q.y - p.y; return (dx || dy) && (!dx || !dy || Math.abs(dx) === Math.abs(dy)); };
    const inc = new Map();
    for (const h of hops) for (const id of h) { if (!inc.has(id)) inc.set(id, []); inc.get(id).push(h); }
    const aligned = (id) => (inc.get(id) || []).reduce((s, [a, b]) => s + (alignable.has(hopKey(a, b)) && exact(pos.get(a), pos.get(b)) ? 1 : 0), 0);
    const total = () => hops.reduce((s, [a, b]) => s + hopCost(a, b), 0);
    const moveTo = (id, c) => {
      const cur = pos.get(id);
      occ.delete(pkey(cur)); at.delete(pkey(cur));
      pos.set(id, c); occ.add(pkey(c)); at.set(pkey(c), id);
    };
    for (let pass = 0; pass < 6; pass++) {
      const involved = new Set();
      for (const [a, b] of hops) {
        if (!hopCost(a, b)) continue;
        involved.add(a); involved.add(b);
        for (const r of hopRoutes(pos.get(a), pos.get(b), grid)) for (const q of r) { const id = at.get(pkey(q)); if (id) involved.add(id); }
      }
      let changed = false;
      for (const id of involved) {
        if (!movable.has(id)) continue;
        const cur = pos.get(id);
        let best = cur, bestS = total() * 10 - aligned(id);
        for (let dx = -1; dx <= 1; dx++) {
          for (let dy = -1; dy <= 1; dy++) {
            if (!dx && !dy) continue;
            const c = { x: cur.x + dx * grid, y: cur.y + dy * grid };
            if (!cellFree(occ, c, id)) continue;
            moveTo(id, c);
            const s = total() * 10 - aligned(id);
            if (s < bestS) { best = c; bestS = s; }
            moveTo(id, cur);
          }
        }
        if (best !== cur) { moveTo(id, best); changed = true; }
      }
      if (!changed) break;
    }
  }

  /**
   * Станция на клетку в стороне от прямой соседей (коридор идёт по x=1, а
   * станция на x=0) даёт V-образный крюк всех её линий: два излома рядом со
   * станцией и станция в изломе. Локальный поиск: новая станция переходит
   * на соседнюю свободную клетку, если от этого у её линий меньше изломов —
   * в перегонах, в самой станции и в соседних станциях (их следующий
   * перегон берётся, если он ровный). Проход трассы через чужую станцию —
   * штраф ×10, как в untangle.
   */
  function unbend(pos, groups, movable, occ, grid, stations) {
    const seqs = groups.map((g) => g.fullIds.filter((id) => pos.has(id)).filter((id, i, a) => i === 0 || id !== a[i - 1]));
    const occBy = new Map();
    seqs.forEach((s, si) => s.forEach((id, i) => {
      if (!movable.has(id)) return;
      if (!occBy.has(id)) occBy.set(id, []);
      occBy.get(id).push([si, i, worldTurn(s[i - 1], id, s[i + 1], stations)]);
    }));
    const at = new Map();
    for (const [id, p] of pos) at.set(pkey(p), id);
    const allHops = [];
    const seenHop = new Set();
    for (const s of seqs) for (const [a, b] of hopsOf(s)) { const k = hopKey(a, b); if (!seenHop.has(k)) { seenHop.add(k); allHops.push([a, b]); } }
    const dirOf = (p, q) => direction(q.x - p.x, q.y - p.y);
    const octiHop = (p, q) => { const dx = q.x - p.x, dy = q.y - p.y; return (dx || dy) && (!dx || !dy || Math.abs(dx) === Math.abs(dy)); };
    // варианты трассы a→b: первый/последний шаг, излом, проходы сквозь станции
    const variants = (aId, bId) => {
      const a = pos.get(aId), b = pos.get(bId);
      const rs = hopRoutes(a, b, grid);
      return rs.map((r) => ({
        first: dirOf(a, r[0] || b), last: dirOf(r[r.length - 1] || a, b), elbow: rs.length > 1 ? 1 : 0,
        through: r.filter((q) => { const id = at.get(pkey(q)); return id && id !== aId && id !== bId; }).length,
      }));
    };
    // сколько чужих перегонов неизбежно (во всех вариантах) идёт через клетку
    const forcedThrough = (c, self) => {
      let n = 0;
      for (const [a, b] of allHops) {
        if (a === self || b === self) continue;
        const pa = pos.get(a), pb = pos.get(b);
        // трасса не выходит из габарита концов — дальние перегоны не считаем
        if (c.x < Math.min(pa.x, pb.x) || c.x > Math.max(pa.x, pb.x) || c.y < Math.min(pa.y, pb.y) || c.y > Math.max(pa.y, pb.y)) continue;
        const rs = hopRoutes(pa, pb, grid);
        if (rs.every((r) => r.some((q) => q.x === c.x && q.y === c.y))) n++;
      }
      return n;
    };
    const localCost = (id) => {
      let cost = 0;
      for (const [si, i, original] of occBy.get(id)) {
        const s = seqs[si];
        const vin = i > 0 ? variants(s[i - 1], id) : [null];
        const vout = i + 1 < s.length ? variants(id, s[i + 1]) : [null];
        const before = i > 1 && octiHop(pos.get(s[i - 2]), pos.get(s[i - 1])) ? dirOf(pos.get(s[i - 2]), pos.get(s[i - 1])) : null;
        const after = i + 2 < s.length && octiHop(pos.get(s[i + 1]), pos.get(s[i + 2])) ? dirOf(pos.get(s[i + 1]), pos.get(s[i + 2])) : null;
        let best = Infinity;
        for (const a of vin) {
          for (const b of vout) {
            let c = 0;
            if (a) c += a.elbow + 10 * a.through + (before === null ? 0 : turnCost(before, a.first));
            if (b) c += b.elbow + 10 * b.through + (after === null ? 0 : turnCost(b.last, after));
            if (a && b) c += turnCost(a.last, b.first, original);
            best = Math.min(best, c);
          }
        }
        cost += best;
      }
      return cost;
    };
    const moveTo = (id, c) => {
      const cur = pos.get(id);
      occ.delete(pkey(cur)); at.delete(pkey(cur));
      pos.set(id, c); occ.add(pkey(c)); at.set(pkey(c), id);
    };
    for (let pass = 0; pass < 4; pass++) {
      let changed = false;
      // сначала самые «изломанные»: иначе сосед успевает подстроиться под
      // станцию с крюком, и коридор съезжает на клетку вместе с ней
      const ordered = [...occBy.keys()].map((id) => [id, localCost(id)]).sort((a, b) => b[1] - a[1]).map((x) => x[0]);
      for (const id of ordered) {
        const cur = pos.get(id);
        const base = localCost(id) + 10 * forcedThrough(cur, id);
        if (!base) continue;
        let best = null, bestS = base;
        for (let dx = -1; dx <= 1; dx++) {
          for (let dy = -1; dy <= 1; dy++) {
            if (!dx && !dy) continue;
            const c = { x: cur.x + dx * grid, y: cur.y + dy * grid };
            if (!cellFree(occ, c, id)) continue;
            moveTo(id, c);
            const s = localCost(id) + 10 * forcedThrough(c, id);
            moveTo(id, cur);
            if (s < bestS) { best = c; bestS = s; }
          }
        }
        if (best) { moveTo(id, best); changed = true; }
      }
      if (!changed) break;
    }
  }

  /**
   * Полосы в пучках: на КАЖДОМ перегоне линии, идущие по нему, собираются
   * по центру (без пустых полос), а порядок выбирается так, чтобы линии не
   * перекрещивались: для пары линий идём назад (потом вперёд) по общему
   * пути до точки расхождения — та, что уходит левее, идёт левой полосой.
   * Полоса > 0 = слева от направления полилинии.
   */
  function assignLanes(lines, pos, stopsByStation, passesByStation) {
    const hops = new Map(); // hopKey -> { a, b, entries: [{ line, seq, idx }] }
    // сквозные проезды: "g>h" -> { g, h, v, keys:Set } — линии, идущие по
    // перегону g и сразу по h через общую станцию v
    const through = new Map();
    const laneKey = (line) => (line.group ? "g:" + line.group : line.id);
    const P = (id) => pos.get(id);
    const vsub = (a, b) => ({ x: a.x - b.x, y: a.y - b.y });
    const reverse = (v) => ({ x: -v.x, y: -v.y });
    lines.forEach((line, order) => {
      const ids = (line._fullIds || line.mtrStationIds).filter((id, i, arr) => i === 0 || id !== arr[i - 1]);
      const reversedIds = ids.slice().reverse();
      // Направление ветки у узла задаёт ближайший отрезок трассы.
      // Хорда до следующей станции может смотреть в другую сторону после излома.
      let pointIdx = 0;
      const arms = ids.map((id) => {
        const p = P(id);
        let at = pointIdx;
        while (at < line.points.length) {
          const q = line.points[at];
          if (q.x === p.x && q.y === p.y) break;
          at++;
        }
        if (at === line.points.length) return null;
        pointIdx = at + 1;
        const ray = (step) => {
          for (let i = at + step; line.points[i]; i += step) {
            const q = line.points[i];
            if (q.x !== p.x || q.y !== p.y) return vsub(q, p);
          }
        };
        return { back: ray(-1), forward: ray(1) };
      });
      line._hopLanes = [];
      for (let i = 0; i + 1 < ids.length; i++) {
        const a = ids[i], b = ids[i + 1];
        const k = hopKey(a, b);
        if (!hops.has(k)) hops.set(k, { a: a < b ? a : b, b: a < b ? b : a, entries: [] });
        if (i > 0) {
          const g = hopKey(ids[i - 1], a);
          for (const [x, y] of [[g, k], [k, g]]) {
            const tk = x + ">" + y;
            if (!through.has(tk)) through.set(tk, { g: x, h: y, v: a, keys: new Set() });
            through.get(tk).keys.add(laneKey(line));
          }
        }
        const h = hops.get(k);
        // последовательность в ориентации перегона a→b
        const fwd = ids[i] === h.a;
        const seq = fwd ? ids : reversedIds;
        const idx = fwd ? i : ids.length - 2 - i;
        // и в обратной ориентации (для сравнения в системе хода другой линии)
        const seqR = fwd ? reversedIds : ids;
        const idxR = seq.length - 2 - idx;
        const entry = { line, order, seq, idx, seqR, idxR, arms, dir: fwd ? 1 : -1, hopIdx: i };
        // объединённые линии (и повторный проезд одной линии по тому же перегону) — одной полосой
        // (раньше проверялась только группа — линия с разворотом по тому же
        // пути занимала две полосы и рисовалась узкой петлёй)
        const twin = h.entries.find((x) => x.line === line || (line.group && x.line.group === line.group));
        if (twin) (twin.dups || (twin.dups = [])).push(entry); else h.entries.push(entry);
      }
    });
    function rayAt(entry, seq, i, step, refDir) {
      const alongLine = entry.dir === refDir;
      const arm = entry.arms[alongLine ? i : seq.length - 1 - i];
      const direction = step * (alongLine ? 1 : -1);
      return arm?.[direction === 1 ? "forward" : "back"] || vsub(P(seq[i + step]), P(seq[i]));
    }
    const leftness = (v, t) => Math.atan2(v.x * t.y - v.y * t.x, v.x * t.x + v.y * t.y);
    // Идём по общему пути от станции (i1 в s1, i2 в s2) шагом step, пока линии
    // совпадают. Ищем пропуск остановок только вдоль общего направления.
    // Близкое повторное соединение разных веток — отдельная развилка.
    // Возвращает последнюю общую станцию перед настоящим расхождением или
    // null, если одна из линий закончилась.
    function walk(s1, i1, s2, i2, step, ray1, ray2) {
      const inside = (s, i) => i >= 0 && i < s.length;
      for (;;) {
        const n1 = i1 + step, n2 = i2 + step;
        if (!inside(s1, n1) || !inside(s2, n2)) return null;
        if (s1[n1] === s2[n2]) { i1 = n1; i2 = n2; continue; }
        if (Math.abs(leftness(ray1(i1, step), ray2(i2, step))) > MIN_ANGLE) return { i1, i2 };
        let rejoin = null;
        for (let k1 = 1; k1 <= 4 && !rejoin; k1++) {
          for (let k2 = 1; k2 <= 4; k2++) {
            const a = i1 + step * k1, b = i2 + step * k2;
            if (inside(s1, a) && inside(s2, b) && s1[a] === s2[b]) { rejoin = [a, b]; break; }
          }
        }
        if (!rejoin) return { i1, i2 };
        [i1, i2] = rejoin;
      }
    }
    const MIN_ANGLE = 0.05; // ~3°: меньше — шум раскладки, а не сторона
    // Сравнение пары ведётся в системе ХОДА опорной линии (раньше по
    // порядку), а не в системе перегона (отсортированные id): та
    // переворачивается от перегона к перегону, и «назад» означало то один
    // конец общего коридора, то другой — если концы противоречат друг другу,
    // линии менялись сторонами на каждой станции. В системе опорной линии
    // решение для пары одно на весь коридор, и пересечение — одно, на конце.
    function cmp(e1, e2) {
      const ref = e1.order < e2.order ? e1 : e2;
      const flip = ref.dir === -1;
      const s1 = flip ? e1.seqR : e1.seq, s2 = flip ? e2.seqR : e2.seq;
      const i1 = flip ? e1.idxR : e1.idx, i2 = flip ? e2.idxR : e2.idx;
      const inRef = (r) => r * ref.dir; // результат в системе ref → в системе перегона
      const ray1 = (i, step) => rayAt(e1, s1, i, step, ref.dir);
      const ray2 = (i, step) => rayAt(e2, s2, i, step, ref.dir);
      // назад: та линия, что приходит левее (относительно хода ref), — левее
      const rb = walk(s1, i1, s2, i2, -1, ray1, ray2);
      if (rb) {
        const back = reverse(ray1(rb.i1, 1));
        const l1 = -leftness(ray1(rb.i1, -1), back), l2 = -leftness(ray2(rb.i2, -1), back);
        if (Math.abs(l1 - l2) > MIN_ANGLE) return inRef(l2 - l1);
      }
      // вперёд: та, что уходит левее, — левее
      const rf = walk(s1, i1 + 1, s2, i2 + 1, 1, ray1, ray2);
      if (rf) {
        const t = reverse(ray1(rf.i1, -1));
        const l1 = leftness(ray1(rf.i1, 1), t), l2 = leftness(ray2(rf.i2, 1), t);
        if (Math.abs(l1 - l2) > MIN_ANGLE) return inRef(l2 - l1);
      }
      // расхождения нет (общий путь целиком) — по номеру линии
      return inRef(e1.order - e2.order);
    }
    // Порядок на перегоне. Раньше каждый перегон сортировался сам по себе
    // через cmp, а cmp для трёх и более линий не транзитивен: при другом
    // составе пучка (линия ушла / добавилась) порядок остальных менялся, и
    // в плотных автобусных коридорах линии менялись местами на каждой
    // станции. Теперь перегоны обрабатываются от самого загруженного по
    // связям: каждый следующий наследует взаимный порядок общих с уже
    // упорядоченными соседями линий (вес 3), cmp решает остальное (вес 1),
    // итог — по числу «побед» (Копленд), устойчиво к нетранзитивности.
    const byH = new Map(), byG = new Map();
    for (const r of through.values()) {
      if (!byH.has(r.h)) byH.set(r.h, []);
      byH.get(r.h).push(r);
      if (!byG.has(r.g)) byG.set(r.g, []);
      byG.get(r.g).push(r);
    }
    // У прямой станции с остановками и пропусками держим останавливающиеся
    // линии рядом. Порядок выбирается для всего общего пучка, иначе полосы
    // поменялись бы местами прямо перед пеньками.
    const stopBlocks = new Map(), visited = new Set();
    const members = (e) => [e, ...(e.dups || [])];
    for (const [seed, hop] of (passesByStation.size ? hops : [])) {
      if (hop.entries.length < 3 || visited.has(seed)) continue;
      const component = [seed];
      visited.add(seed);
      let stops = null, conflicting = false;
      for (const hk of component) {
        const h = hops.get(hk);
        for (const r of byH.get(hk) || []) {
          const g = hops.get(r.g);
          if (r.g === hk || r.keys.size !== h.entries.length || g.entries.length !== h.entries.length) continue;
          if (!visited.has(r.g)) { visited.add(r.g); component.push(r.g); }
          const stopIds = stopsByStation.get(r.v), passIds = passesByStation.get(r.v);
          if (!stopIds || !passIds) continue;
          const arm = (hop) => {
            const e = hop.entries[0];
            return hop.a === r.v ? rayAt(e, e.seq, e.idx, 1, 1) : rayAt(e, e.seq, e.idx + 1, -1, 1);
          };
          if (Math.abs(leftness(arm(h), reverse(arm(g)))) > MIN_ANGLE) continue;
          const groupStops = h.entries.filter((e) => members(e).some((m) => stopIds.has(m.line.id)));
          if (groupStops.length < 2 || groupStops.length === h.entries.length) continue;
          if (!h.entries.every((e) => groupStops.includes(e) || members(e).some((m) => passIds.has(m.line.id)))) continue;
          const keys = new Set(groupStops.map((e) => laneKey(e.line)));
          if (!stops) stops = keys;
          else if (keys.size !== stops.size || [...keys].some((k) => !stops.has(k))) conflicting = true;
        }
      }
      if (stops && !conflicting) for (const hk of component) stopBlocks.set(hk, stops);
    }

    function groupStops(hk, order) {
      const stops = stopBlocks.get(hk);
      if (!stops) return order;
      const stopping = [], passing = [];
      let passed = 0;
      for (const e of order) {
        if (stops.has(laneKey(e.line))) stopping.push({ e, passed });
        else { passing.push(e); passed++; }
      }
      // Медиана числа пропусков перед каждой остановкой даёт меньше всего
      // перестановок. Внутренний порядок обеих групп сохраняется.
      const cut = stopping[Math.floor(stopping.length / 2)].passed;
      return [...passing.slice(0, cut), ...stopping.map(({ e }) => e), ...passing.slice(cut)];
    }
    const posIn = new Map(); // hopKey -> Map(laneKey -> позиция; больше = левее в системе перегона a→b)
    const sIn = (hk, v) => (hops.get(hk).b === v ? 1 : -1); // приезд в v по перегону: совпадает с a→b?
    const sOut = (hk, v) => (hops.get(hk).a === v ? 1 : -1); // отъезд из v
    const assign = (m, e, base) => {
      m.set(laneKey(e.line), base);
      e.line._hopLanes[e.hopIdx] = base * e.dir;
      (e.dups || []).forEach((d) => { d.line._hopLanes[d.hopIdx] = base * d.dir; });
    };
    // Перегон, ВСЕ линии которого приходят через узел v с одного уже
    // упорядоченного соседнего перегона g (пучок только теряет линии или
    // идёт целиком), берёт порядок g — иначе линии меняются местами в узле.
    // В развилке вне станции (узел "~", её не прикрывает значок) берутся и
    // сами позиции: пересчёт к центру давал ступеньку у оставшихся линий.
    // Если ушедшая линия была в середине, до следующей станции остаётся
    // пустая полоса — к центру пучок вернётся под значком станции
    function inheritFrom(hk) {
      const list = hops.get(hk).entries;
      const neighbours = byH.get(hk) || [];
      const block = stopBlocks.get(hk);
      const sameBundle = (r) => stopBlocks.get(r.g) === block;
      const sources = block ? neighbours.slice().sort((a, b) => Number(sameBundle(b)) - Number(sameBundle(a))) : neighbours;
      for (const r of sources) {
        if (r.g === hk || !posIn.has(r.g) || !list.every((e) => r.keys.has(laneKey(e.line)))) continue;
        const pg = posIn.get(r.g), sg = sIn(r.g, r.v) * sOut(hk, r.v);
        const val = (e) => pg.get(laneKey(e.line)) * sg; // больше = левее в системе hk
        if (list.some((e) => val(e) == null || Number.isNaN(val(e)))) continue;
        const sorted = list.slice().sort((a, b) => val(b) - val(a));
        if (groupStops(hk, sorted).some((e, i) => e !== sorted[i])) continue;
        const vals = sorted.map(val);
        // в станции — тоже, если пучок без дыр и смещён от оси не больше
        // чем на полосу: одиночная линия после развилки иначе делала
        // ступеньку прямо у тонкого значка
        const tight = vals.every((v, i) => !i || Math.abs(vals[i - 1] - v - 1) < 1e-6);
        const mean = vals.reduce((a, b) => a + b, 0) / vals.length;
        const keep = r.v[0] === "~" || (tight && Math.abs(mean) <= 1);
        const n = list.length, m = new Map();
        sorted.forEach((e, k) => assign(m, e, keep ? vals[k] : (n - 1) / 2 - k));
        posIn.set(hk, m);
        return true;
      }
      return false;
    }
    function orderHop(hk) {
      if (inheritFrom(hk)) return;
      const list = hops.get(hk).entries;
      const n = list.length;
      const score = new Array(n).fill(0);
      const nb = (byH.get(hk) || []).filter((r) => posIn.has(r.g));
      for (let i = 0; i < n; i++) {
        for (let j = i + 1; j < n; j++) {
          const ki = laneKey(list[i].line), kj = laneKey(list[j].line);
          let pref = -Math.sign(cmp(list[i], list[j])); // > 0 — i левее j
          for (const r of nb) {
            if (!r.keys.has(ki) || !r.keys.has(kj)) continue;
            const pg = posIn.get(r.g);
            pref += 3 * Math.sign(pg.get(ki) - pg.get(kj)) * sIn(r.g, r.v) * sOut(hk, r.v);
          }
          score[i] += Math.sign(pref);
          score[j] -= Math.sign(pref);
        }
      }
      const idx = list.map((_, i) => i).sort((i, j) => score[j] - score[i] || cmp(list[i], list[j]));
      const m = new Map();
      groupStops(hk, idx.map((i) => list[i])).forEach((e, k) => assign(m, e, (n - 1) / 2 - k));
      posIn.set(hk, m);
    }
    const frontier = new Map();
    const allHops = [...hops.keys()];
    for (let step = 0; step < allHops.length; step++) {
      let best = null, bf = -1, bn = -1;
      for (const k of allHops) {
        if (posIn.has(k)) continue;
        const f = frontier.get(k) || 0, n = hops.get(k).entries.length;
        if (f > bf || (f === bf && n > bn)) { best = k; bf = f; bn = n; }
      }
      orderHop(best);
      for (const r of byG.get(best) || []) frontier.set(r.h, (frontier.get(r.h) || 0) + r.keys.size);
    }
    // Развилки вне станций (узлы "~"): линии, продолжающие путь с соседнего
    // перегона g, сохраняют на перегоне свои позиции с g, а новые (пришли
    // с другой стороны) встают С КРАЮ — следом за крайней продолжающей.
    // Иначе пучок пересчитывался к центру и все линии делали ступеньку;
    // так бывает и при «стволе», упорядоченном позже ветки, и когда в одном
    // узле линии и приходят, и уходят. Если новая линия по порядку попала
    // между продолжающими или порядок продолжающих не совпал — не трогаем
    for (let pass = 0; pass < 3; pass++) {
      for (const hk of allHops) {
        const list = hops.get(hk).entries, cur = posIn.get(hk);
        const byCur = list.slice().sort((a, b) => cur.get(laneKey(b.line)) - cur.get(laneKey(a.line)));
        let best = null;
        for (const r of byH.get(hk) || []) {
          if (r.v[0] !== "~" || r.g === hk || !posIn.has(r.g)) continue;
          const cont = byCur.filter((e) => r.keys.has(laneKey(e.line)));
          if (cont.length && (!best || cont.length > best.cont.length)) best = { r, cont };
        }
        if (!best) continue;
        const { r, cont } = best;
        const pg = posIn.get(r.g), sg = sIn(r.g, r.v) * sOut(hk, r.v);
        const val = (e) => pg.get(laneKey(e.line)) * sg;
        if (cont.some((e, i) => i && !(val(cont[i - 1]) > val(e)))) continue;
        const first = byCur.indexOf(cont[0]), last = byCur.indexOf(cont[cont.length - 1]);
        if (last - first + 1 !== cont.length) continue;
        const m = new Map();
        byCur.forEach((e, k) => assign(m, e, k < first ? val(cont[0]) + (first - k)
          : k > last ? val(cont[cont.length - 1]) - (k - last) : val(e)));
        posIn.set(hk, m);
      }
    }
    // полосы перегонов → полосы отрезков полилинии (между станциями бывают изломы)
    for (const line of lines) {
      const ids = (line._fullIds || line.mtrStationIds).filter((id, i, arr) => i === 0 || id !== arr[i - 1]);
      const lanes = [];
      let h = 0;
      for (let i = 0; i + 1 < line.points.length; i++) {
        lanes.push(line._hopLanes[Math.min(h, line._hopLanes.length - 1)] || 0);
        const q = line.points[i + 1], next = P(ids[h + 1]);
        if (next && q.x === next.x && q.y === next.y) h++;
      }
      line.lanes = lanes;
      delete line._hopLanes;
      delete line._fullIds;
    }
  }

  /**
   * Уплотнение пучков: если на отрезке между полосами нет ни одной линии (дыра —
   * соседей по пучку здесь нет, они присоединяются дальше), полосы сдвигаются
   * вплотную вокруг прежней середины. Линии идут рядом сразу после поворота и
   * расходятся к своим местам в пучке только там, где присоединяются остальные.
   * Порядок линий не меняется, равные полосы (общая группа) остаются равными.
   */
  function compactLanes(lines) {
    const segs = new Map();
    for (const l of lines) {
      if (!l.lanes) continue;
      for (let i = 0; i + 1 < l.points.length; i++) {
        const a = l.points[i], b = l.points[i + 1];
        const fwd = a.x < b.x || (a.x === b.x && a.y < b.y);
        const key = (fwd ? [a, b] : [b, a]).map(pkey).join(">");
        if (!segs.has(key)) segs.set(key, []);
        segs.get(key).push({ l, i, sign: fwd ? 1 : -1 });
      }
    }
    // предложение: новые полосы отрезков, где есть дыры
    const prop = new Map(); // key → [{e, lane}]
    for (const [key, arr] of segs) {
      if (arr.length < 2) continue;
      const val = (e) => Math.round((e.l.lanes[e.i] || 0) * e.sign * 100) / 100;
      const vs = [...new Set(arr.map(val))].sort((x, y) => x - y);
      if (vs.length < 2 || !vs.some((v, j) => j && v - vs[j - 1] > 1.01)) continue;
      const m = [0];
      for (let j = 1; j < vs.length; j++) m.push(m[j - 1] + Math.min(1, vs[j] - vs[j - 1]));
      const shift = (vs[0] + vs[vs.length - 1]) / 2 - (m[0] + m[m.length - 1]) / 2;
      prop.set(key, arr.map((e) => ({ e, lane: e.sign * (m[vs.indexOf(val(e))] + shift) })));
    }
    // Полоса меняется только на повороте: смена на прямом участке давала бы
    // ступеньку-зигзаг рядом со станцией. Такие предложения отбрасываем.
    const bend = (l, i) => {
      const pts = l.points;
      const u = unitV(pts[i - 1], pts[i]), w = unitV(pts[i], pts[i + 1]);
      return Math.abs(u.x * w.y - u.y * w.x) > 1e-3;
    };
    const unitV = (a, b) => { const d = Math.hypot(b.x - a.x, b.y - a.y) || 1; return { x: (b.x - a.x) / d, y: (b.y - a.y) / d }; };
    const cur = (e) => e.l.__nl && e.l.__nl.has(e.i) ? e.l.__nl.get(e.i) : e.l.lanes[e.i];
    for (const arr of prop.values()) for (const { e, lane } of arr) { (e.l.__nl = e.l.__nl || new Map()).set(e.i, lane); }
    for (let pass = 0; pass < 6; pass++) {
      const reject = new Set();
      for (const [key, arr] of prop) {
        for (const { e } of arr) {
          const n = e.l.points.length - 1;
          const bad = (j) => j >= 0 && j < n && e.l.lanes[e.i] === e.l.lanes[j] && cur(e) !== (e.l.__nl.has(j) ? e.l.__nl.get(j) : e.l.lanes[j]);
          if ((e.i > 0 && bad(e.i - 1) && !bend(e.l, e.i)) || (e.i + 1 < n && bad(e.i + 1) && !bend(e.l, e.i + 1))) { reject.add(key); break; }
        }
      }
      if (!reject.size) break;
      for (const key of reject) {
        for (const { e } of prop.get(key)) e.l.__nl.delete(e.i);
        prop.delete(key);
      }
    }
    for (const l of lines) {
      if (l.__nl) { for (const [i, v] of l.__nl) l.lanes[i] = v; delete l.__nl; }
    }
  }

  /**
   * Экспресс-линии: если участок линии A→C пропускает станции, по которым
   * проходит другая линия (A…B…C подряд), экспресс рисуется по её трассе и
   * идёт в пучке рядом с остальными, а B помечается как «проходит без
   * остановки». g.fullIds — путь со всеми проходимыми станциями, g.pass —
   * только пропущенные.
   */
  // Цепочка a…c другой линии годится как трасса экспресса a→c, только если
  // это действительно тот же коридор: промежуточные станции не являются
  // остановками самого экспресса (иначе это его же петля/разворот), идут
  // по порядку вдоль a→c, недалеко от прямой, а путь по цепочке не длиннее
  // прямого перегона больше чем на четверть. Без этой проверки линия
  // «уходила» через 10+ чужих станций — петли на пол-схемы.
  function expressChainOk(seg, stops, stById) {
    const P = seg.map((id) => stById.get(id));
    const a = P[0], c = P[P.length - 1];
    const dx = c.x - a.x, dz = c.z - a.z, d = Math.hypot(dx, dz);
    if (!d) return false;
    let path = 0, prevT = 0;
    for (let k = 1; k < P.length; k++) {
      path += Math.hypot(P[k].x - P[k - 1].x, P[k].z - P[k - 1].z);
      if (k === P.length - 1) break;
      if (stops.has(seg[k])) return false;
      const t = ((P[k].x - a.x) * dx + (P[k].z - a.z) * dz) / (d * d);
      const off = Math.abs((P[k].x - a.x) * dz - (P[k].z - a.z) * dx) / d;
      if (t <= prevT || t >= 1 || off > d * 0.2) return false;
      prevT = t;
    }
    return path <= d * 1.25;
  }

  function expandExpress(groups, stById) {
    for (const g of groups) {
      const ids = g.main.stationIds.filter((s) => stById.has(s));
      const stops = new Set(ids);
      const full = [], pass = new Set();
      ids.forEach((c, i) => {
        if (!i) { full.push(c); return; }
        const a = ids[i - 1];
        let best = null;
        for (const h of groups) {
          if (h === g) continue;
          const hid = h.main.stationIds;
          const ia = hid.indexOf(a), ic = hid.indexOf(c);
          if (ia < 0 || ic < 0 || Math.abs(ic - ia) < 2 || Math.abs(ic - ia) > 14) continue;
          const seg = ia < ic ? hid.slice(ia, ic + 1) : hid.slice(ic, ia + 1).reverse();
          if (!seg.every((x) => stById.has(x))) continue;
          if (!expressChainOk(seg, stops, stById)) continue;
          if (!best || seg.length < best.length) best = seg;
        }
        if (best) {
          best.slice(1, -1).forEach((x) => { if (!stops.has(x)) pass.add(x); });
          full.push(...best.slice(1));
        } else full.push(c);
      });
      g.fullIds = full.filter((x, i, arr) => i === 0 || x !== arr[i - 1]);
      g.pass = [...pass];
    }
  }

  // Сжатие пустот по одной оси: промежутки между соседними значениями
  // длиннее maxGap сокращаются до maxGap (порядок сохраняется). Карта
  // {xs, ys} хранится в mtrMeta.cmp: при повторном построении новые станции
  // проходят то же преобразование, что и старые (иначе они слипаются).
  function makeCmp(vals, maxGap) {
    const xs = [...new Set(vals.map((v) => Math.round(v * 100) / 100))].sort((p, q) => p - q);
    const ys = [xs[0]];
    for (let i = 1; i < xs.length; i++) ys.push(ys[i - 1] + Math.min(xs[i] - xs[i - 1], maxGap));
    return { xs, ys };
  }
  function applyCmp(m, v) {
    const { xs, ys } = m;
    if (!xs || xs.length < 2) return v;
    if (v <= xs[0]) return ys[0] + (v - xs[0]);
    if (v >= xs[xs.length - 1]) return ys[ys.length - 1] + (v - xs[xs.length - 1]);
    let lo = 0, hi = xs.length - 1;
    while (hi - lo > 1) { const k = (lo + hi) >> 1; if (xs[k] <= v) lo = k; else hi = k; }
    const u = (v - xs[lo]) / ((xs[hi] - xs[lo]) || 1);
    return ys[lo] + (ys[hi] - ys[lo]) * u;
  }

  function buildFromMtr(data, types, prevIn, opts) {
    opts = opts || {};
    const prev = C().normalize(prevIn);
    const grid = prev.grid;
    const stById = new Map(data.stations.map((s) => [s.id, s]));
    const groups = groupRoutes(data.routes, types);
    expandExpress(groups, stById);

    const prevLines = prev.lines;
    const prevStations = new Map(prev.stations.filter((s) => isMtr(s.id, P_ST)).map((s) => [s.mtrStationId, s]));
    const prevTransfers = new Map(prev.transfers.filter((t) => isMtr(t.id, P_TR)).map((t) => [t.id, t]));
    const hadMtr = prevLines.some((l) => isMtr(l.id, P_LINE));
    let meta = prev.mtrMeta && prev.mtrMeta.grid === grid ? prev.mtrMeta : computeMeta(groups, stById, grid, prev.style, opts.minGap);

    const lineIdOf = (g) => P_LINE + g.main.id;
    const stLines = new Map();
    for (const g of groups) {
      for (const id of g.main.stationIds) {
        if (!stById.has(id)) continue;
        if (!stLines.has(id)) stLines.set(id, new Set());
        stLines.get(id).add(lineIdOf(g));
      }
    }

    const pos = new Map(), occ = new Set();
    Object.assign(occ, { pos, grid, minGap: MIN_GAPS.includes(opts.minGap) ? opts.minGap : 0 });
    for (const id of stLines.keys()) {
      const p = prevStations.get(id);
      if (p) { pos.set(id, { x: p.x, y: p.y }); occ.add(pkey(p)); }
    }
    // пользовательские станции тоже занимают клетки
    prev.stations.filter((s) => !isMtr(s.id, P_ST)).forEach((s) => occ.add(pkey(s)));
    const fresh = [...stLines.keys()].filter((id) => !pos.has(id))
      .sort((a, b) => stLines.get(b).size - stLines.get(a).size);
    // «сырые» позиции: существующие станции — на своих местах (закреплены)
    const raw = new Map();
    const world = (s) => ({ x: (s.x - meta.cx) * meta.scale, y: (s.z - meta.cz) * meta.scale });
    // сжатие задаётся один раз — при первом построении; дальше действует
    // сохранённая карта, чтобы старые и новые станции лежали в одной системе
    if (!meta.cmp && !hadMtr && opts.compress > 0 && stLines.size > 1) {
      // карта строится по ВСЕМ станциям сервера, а не по выбранным типам:
      // иначе при добавлении типов позже её опорных точек не хватает и
      // станции между ними слипаются
      const used = new Set(data.routes.flatMap((r) => r.stationIds));
      const all = [...used].filter((id) => stById.has(id)).map((id) => world(stById.get(id)));
      meta = Object.assign({}, meta, {
        cmp: { x: makeCmp(all.map((q) => q.x), opts.compress * grid), y: makeCmp(all.map((q) => q.y), opts.compress * grid) },
      });
    }
    const fx = (v) => (meta.cmp ? applyCmp(meta.cmp.x, v) : v);
    const fy = (v) => (meta.cmp ? applyCmp(meta.cmp.y, v) : v);
    for (const id of stLines.keys()) {
      const w = world(stById.get(id));
      raw.set(id, pos.has(id) ? { ...pos.get(id) } : { x: fx(w.x), y: fy(w.y) });
    }
    const hopSeen = new Set(), allHops = [];
    for (const g of groups) {
      for (const [a, b] of hopsOf(g.fullIds)) {
        const k = hopKey(a, b);
        if (!hopSeen.has(k)) { hopSeen.add(k); allHops.push([a, b]); }
      }
    }
    const alignable = straighten(raw, allHops, new Set(pos.keys()), opts.alignTol);
    for (const id of fresh) {
      const p = placeFree(raw.get(id), grid, occ, id);
      pos.set(id, p);
      occ.add(pkey(p));
    }
    const freshSet = new Set(fresh);
    gridAlign(pos, allHops, alignable, freshSet, occ, grid);
    untangle(pos, allHops, alignable, freshSet, occ, grid);
    unbend(pos, groups, freshSet, occ, grid, stById);

    const usedPrev = new Set();
    const plan = groups.map((g) => {
      const id = lineIdOf(g);
      const old = prevLines.find((l) => l.id === id)
        || prevLines.find((l) => isMtr(l.id, P_LINE) && !usedPrev.has(l) && (l.mtrRouteIds || []).some((r) => g.routeIds.includes(r)));
      if (old) usedPrev.add(old);
      const ids = g.main.stationIds.filter((s) => stById.has(s));
      const sameRoute = old && JSON.stringify(old.mtrStationIds) === JSON.stringify(ids)
        && JSON.stringify(old.mtrPassIds || []) === JSON.stringify(g.pass)
        && !g.fullIds.some((s) => freshSet.has(s)) && old.points.length >= 2;
      return { id, old, ids, sameRoute };
    });
    const paths = slideOffBends(groups, plan.map((x) => (x.sameRoute ? x.old.points : null)), pos, occ, freshSet, grid, prev.style, stById);
    // первый по порядку MTR маршрут каждого номера — его цвет и название
    const firstOfNumber = new Map();
    for (const g of groups) {
      const k = numberKey(g.first);
      const cur = firstOfNumber.get(k);
      if (k && (!cur || data.routes.indexOf(g.first) < data.routes.indexOf(cur))) firstOfNumber.set(k, g.first);
    }
    const numberCount = new Map();
    for (const g of groups) { const k = numberKey(g.first); if (k) numberCount.set(k, (numberCount.get(k) || 0) + 1); }
    const lines = groups.map((g, gi) => {
      const { id, old, ids } = plan[gi];
      const nk = numberKey(g.first);
      const src = firstOfNumber.get(nk) || g.first;
      const nm = splitName(src.name);
      const line = Object.assign(
        { name: nm.name, number: g.first.number || "", color: src.color, width: null, dash: "solid", offset: 0 },
        old || {},
        { id, mtrRouteIds: g.routeIds, mtrStationIds: ids, mtrPassIds: g.pass, mtrType: g.main.type, points: paths[gi] });
      // несколько линий с одним номером — группа (одна полоса на общих
      // перегонах, одна строка легенды). Ручную группу не трогаем; цвет и
      // название — только при первом объединении, дальше их можно править
      if (numberCount.get(nk) > 1 && !line.group) {
        line.group = "n:" + nk;
        line.color = src.color;
        line.name = nm.name;
      }
      line._fullIds = g.fullIds;
      // проекты до полос по перегонам хранили авто-сдвиг в offset — сбрасываем
      if (old && !old.lanes) line.offset = 0;
      return line;
    });
    // скрытые линии полос не занимают (как в relayoutLanes): иначе после
    // пересборки в пучках видимых линий оставались дыры под скрытых соседей
    const visible = lines.filter((l) => !l.hidden);
    const passesByStation = new Map();
    for (const l of lines) for (const sid of l.mtrPassIds) {
      if (!passesByStation.has(sid)) passesByStation.set(sid, new Set());
      passesByStation.get(sid).add(l.id);
    }
    splitOverlaps(visible, insertPoint);
    withJunctions(visible, [...stLines.keys()], pos);
    assignLanes(visible, pos, stLines, passesByStation);
    compactLanes(visible);
    lines.forEach((l) => { if (l.hidden) { delete l.lanes; delete l._fullIds; } });
    const lineIds = new Set(lines.map((l) => l.id));
    const userLines = prevLines.filter((l) => !isMtr(l.id, P_LINE));

    const stations = [];
    for (const [id, lset] of stLines) {
      const s = stById.get(id);
      const nm = splitName(s.name);
      const old = prevStations.get(id);
      const myLines = [...lset];
      const passLineIds = [...(passesByStation.get(id) || [])];
      if (old) {
        const keepUser = old.lineIds.filter((l) => !isMtr(l, P_LINE));
        const st = Object.assign({}, old, { lineIds: [...myLines, ...keepUser], passLineIds, mtrName: s.name });
        // переименование в MTR доходит до схемы, если имя не правили вручную
        const oldNm = splitName(old.mtrName);
        if (old.name === oldNm.name) st.name = nm.name;
        if ((old.sub || "") === oldNm.sub) st.sub = nm.sub;
        stations.push(st);
      } else {
        const p = pos.get(id);
        stations.push({
          id: P_ST + id, mtrStationId: id, mtrName: s.name, name: nm.name, sub: nm.sub,
          x: p.x, y: p.y, style: "auto", label: { pos: "auto", angle: 0 }, lineIds: myLines, passLineIds,
        });
      }
    }
    stations.forEach((st) => { st.passLineIds = (st.passLineIds || []).filter((l) => lineIds.has(l)); });
    const userStations = prev.stations.filter((s) => !isMtr(s.id, P_ST))
      .map((s) => Object.assign({}, s, { lineIds: s.lineIds.filter((l) => !isMtr(l, P_LINE) || lineIds.has(l)) }));

    // Пересадки: компоненты связности по connections
    const parent = new Map();
    const find = (x) => { while (parent.get(x) !== x) { parent.set(x, parent.get(parent.get(x))); x = parent.get(x); } return x; };
    for (const id of stLines.keys()) parent.set(id, id);
    for (const id of stLines.keys()) {
      for (const c of stById.get(id).connections || []) if (parent.has(c)) parent.set(find(id), find(c));
    }
    const comps = new Map();
    for (const id of stLines.keys()) {
      const r = find(id);
      if (!comps.has(r)) comps.set(r, []);
      comps.get(r).push(id);
    }
    const transfers = [];
    for (const ids of comps.values()) {
      if (ids.length < 2) continue;
      ids.sort();
      const id = P_TR + ids[0];
      transfers.push(Object.assign({}, prevTransfers.get(id) || {}, { id, stationIds: ids.map((s) => P_ST + s) }));
    }
    const allStationIds = new Set([...stations, ...userStations].map((s) => s.id));
    const userTransfers = prev.transfers.filter((t) => !isMtr(t.id, P_TR) && t.stationIds.filter((s) => allStationIds.has(s)).length >= 2);

    const result = Object.assign({}, prev, {
      lines: [...lines, ...userLines],
      stations: [...stations, ...userStations],
      transfers: [...transfers, ...userTransfers],
      mtrMeta: meta,
    });
    if (!hadMtr) {
      const b = C().bounds(result);
      if (b) result.legend = Object.assign({}, result.legend, { x: b.maxX + grid * 4, y: b.minY });
    }
    return {
      project: C().normalize(result),
      stats: {
        lines: lines.length,
        stations: stations.length,
        transfers: transfers.length,
        newStations: fresh.length,
        removedLines: prevLines.filter((l) => isMtr(l.id, P_LINE)).length - usedPrev.size,
        hadMtr,
        // старая схема строилась без сохранённой карты сжатия — новые станции не сжимаем
        compressSkipped: !!(hadMtr && !meta.cmp && opts.compress > 0),
      },
    };
  }

  // ------------------------------------------------------------
  // История и сохранение
  // ------------------------------------------------------------
  function pushHistory() {
    undoStack.push(JSON.stringify(project));
    if (undoStack.length > HISTORY_LIMIT) undoStack.shift();
    redoStack = [];
  }
  function undo() {
    if (!undoStack.length) return;
    redoStack.push(JSON.stringify(project));
    project = C().normalize(JSON.parse(undoStack.pop()));
    sel = null; group = null;
    changed();
  }
  function redo() {
    if (!redoStack.length) return;
    undoStack.push(JSON.stringify(project));
    project = C().normalize(JSON.parse(redoStack.pop()));
    sel = null; group = null;
    changed();
  }
  function changed() {
    render();
    renderProps();
    scheduleSave();
  }
  function scheduleSave() {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
      try { if (typeof savePrefsToServer === "function") savePrefsToServer(); } catch (e) {}
    }, SAVE_DELAY);
    scheduleViewPush();
  }

  // ------------------------------------------------------------
  // Отрисовка редактора
  // ------------------------------------------------------------
  function applyView() {
    const v = project.view;
    el.world.setAttribute("transform", `translate(${v.x} ${v.y}) scale(${v.zoom})`);
    el.zoomLabel.textContent = Math.round(v.zoom * 100) + "%";
    const r = el.svg.getBoundingClientRect();
    // сетка — прямоугольник с паттерном на видимую область
    el.gridPattern.setAttribute("width", project.grid);
    el.gridPattern.setAttribute("height", project.grid);
    el.gridDot.setAttribute("r", String(Math.max(0.6, 1 / v.zoom)));
    const x0 = -v.x / v.zoom, y0 = -v.y / v.zoom;
    el.gridRect.setAttribute("x", x0 - project.grid);
    el.gridRect.setAttribute("y", y0 - project.grid);
    el.gridRect.setAttribute("width", r.width / v.zoom + project.grid * 2);
    el.gridRect.setAttribute("height", r.height / v.zoom + project.grid * 2);
    el.gridRect.style.display = v.zoom * project.grid >= 6 ? "" : "none";
  }

  function render() {
    if (!el.svg) return;
    el.svg.style.background = project.style.bg;
    const hl = highlightSet();
    hlKey = hl ? [...hl].sort().join("|") : "";
    lastDrawn = C().render(el.scene, project, { live: ui.live ? liveData : null, highlight: hl });
    applyView();
    renderOverlay();
    updateDocStats();
  }

  // ------------------------------------------------------------
  // Overlay: выделение, точки правки, фигуры
  // ------------------------------------------------------------
  function rotPt(p, c, deg) {
    const a = (deg * Math.PI) / 180, ca = Math.cos(a), sa = Math.sin(a);
    const dx = p.x - c.x, dy = p.y - c.y;
    return { x: c.x + dx * ca - dy * sa, y: c.y + dx * sa + dy * ca };
  }

  const SHAPE_TOOLS = { rect: "rect", ellipse: "ellipse", shapeline: "line", text: "text", icon: "icon" };

  // Рамка, ручки изменения размера и ручка поворота выбранной фигуры
  function drawShapeHandles(g, sh) {
    const mk = C().el;
    const z = project.view.zoom;
    const s = 8 / z;
    const b = C().shapeBox(sh, project.style.fontFamily);
    const c = { x: b.x + b.w / 2, y: b.y + b.h / 2 };
    const rot = sh.type === "line" ? 0 : sh.rot;
    if (sh.type === "line") {
      [["p1", sh.x, sh.y], ["p2", sh.x + sh.w, sh.y + sh.h]].forEach(([hn, x, y]) => {
        mk("rect", { x: x - s / 2, y: y - s / 2, width: s, height: s, rx: 1.5 / z, class: "sc-handle mine", "data-kind": "shandle", "data-h": hn, "stroke-width": 1.5 / z }, g);
      });
      return;
    }
    const corners = [[b.x, b.y], [b.x + b.w, b.y], [b.x + b.w, b.y + b.h], [b.x, b.y + b.h]].map(([x, y]) => rotPt({ x, y }, c, rot));
    mk("polygon", { points: corners.map((q) => `${q.x},${q.y}`).join(" "), class: "sc-shape-box", "stroke-width": 1.5 / z }, g);
    if (sh.type === "text") return;
    const pts = {
      nw: [b.x, b.y], n: [c.x, b.y], ne: [b.x + b.w, b.y], e: [b.x + b.w, c.y],
      se: [b.x + b.w, b.y + b.h], s: [c.x, b.y + b.h], sw: [b.x, b.y + b.h], w: [b.x, c.y],
    };
    for (const hn of Object.keys(pts)) {
      const q = rotPt({ x: pts[hn][0], y: pts[hn][1] }, c, rot);
      mk("rect", { x: q.x - s / 2, y: q.y - s / 2, width: s, height: s, rx: 1.5 / z, class: "sc-handle mine", "data-kind": "shandle", "data-h": hn, "stroke-width": 1.5 / z }, g);
    }
    const top = rotPt({ x: c.x, y: b.y }, c, rot);
    const knob = rotPt({ x: c.x, y: b.y - 24 / z }, c, rot);
    mk("line", { x1: top.x, y1: top.y, x2: knob.x, y2: knob.y, class: "sc-shape-box", "stroke-width": 1.5 / z }, g);
    mk("circle", { cx: knob.x, cy: knob.y, r: s * 0.65, class: "sc-handle mine", "data-kind": "shandle", "data-h": "rot", "stroke-width": 1.5 / z }, g);
  }

  // Где реально нарисован значок станции (он может стоять не в вершине, а за изломом)
  function markPos(st) {
    const geo = lastDrawn && lastDrawn.geos && lastDrawn.geos.get(st.id);
    return geo ? geo.c : st;
  }

  // По одному <g data-kind="badge" data-line> на видимый значок.
  function badgeNodes(stId) {
    if (!el.scene) return [];
    return Array.from(el.scene.querySelectorAll('[data-kind="badge"]')).filter((n) => n.getAttribute("data-id") === stId);
  }
  function badgeBox(stId, lineId) {
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (const n of badgeNodes(stId)) {
      if (lineId && n.getAttribute("data-line") !== lineId) continue;
      let b;
      try { b = n.getBBox(); } catch (e) { continue; }
      x0 = Math.min(x0, b.x); y0 = Math.min(y0, b.y); x1 = Math.max(x1, b.x + b.width); y1 = Math.max(y1, b.y + b.height);
    }
    return x0 === Infinity ? null : { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
  }
  function badgeOffset(badge, lineId) {
    if (!lineId) return { x: badge.dx, y: badge.dy };
    const [, x, y] = badge.offsets.find(([id]) => id === lineId) || [lineId, 0, 0];
    return { x, y };
  }

  function setBadgeOffset(badge, lineId, { x, y }) {
    if (!lineId) {
      badge.dx = Math.max(-2000, Math.min(2000, x));
      badge.dy = Math.max(-2000, Math.min(2000, y));
      return;
    }
    badge.offsets = badge.offsets.filter(([id]) => id !== lineId);
    if (x || y) badge.offsets.push([lineId, Math.max(-20000, Math.min(20000, x)), Math.max(-20000, Math.min(20000, y))]);
  }
  function badgeTargets() {
    if (sel?.kind !== "badge") return [];
    return sel.badges.flatMap(({ id, lineId }) => {
      const st = project.stations.find((s) => s.id === id);
      const line = project.lines.find((l) => l.id === lineId);
      return st && line ? [{ st, line }] : [];
    });
  }
  // Бейдж на карте — одна плашка на все линии с тем же номером и цветом (раскладка
  // сворачивает их по ключу «номер|цвет»), поэтому правка идёт по всем таким линиям
  // карты и по объединённым с ними. Набор берётся ОДИН раз — в начале правки (фокус
  // поля / открытие запроса): по ходу набора номер уже другой, а пустой номер
  // совпал бы со всеми безномерными линиями цвета. Без номера — только линия и её группа
  function badgeSyncSet(line) {
    const base = (line.number || "") ? project.lines.filter((l) => (l.number || "") === line.number && l.color === line.color) : [line];
    const out = new Set();
    for (const l of base.length ? base : [line]) groupOf(l).forEach((m) => out.add(m));
    return [...out];
  }
  function applyBadgeNumber(set, v) { set.forEach((l) => { l.number = v; }); }
  function editBadgeNumber() {
    if (sel?.kind !== "badge" || sel.badges.length !== 1) return;
    const line = badgeTargets()[0]?.line;
    if (!line) return;
    const old = line.number || "";
    const set = badgeSyncSet(line);
    askText(tt("schemeAskBadgeNumber"), old, (raw) => {
      // пустой номер убрал бы бейдж (и выделение стало бы невидимым) — оставляем прежний;
      // тот же номер — не шаг истории
      const v = String(raw).trim();
      if (!v || v === old) return;
      pushHistory();
      applyBadgeNumber(set, v);
      changed();
    });
  }
  // «Удалить» у блока номеров — скрыть; вернуть можно в свойствах станции
  function hideSelectedBadges() {
    const targets = badgeTargets();
    if (!targets.length) return;
    pushHistory();
    for (const { st, line } of targets) {
      if (!st.badge.hiddenLineIds.includes(line.id)) st.badge.hiddenLineIds.push(line.id);
    }
    const { st } = targets[0];
    sel = targets.every((t) => t.st === st) ? { kind: "station", id: st.id } : null;
    changed();
  }

  // выделенная линия вместе с объединёнными с ней — для подсветки
  function highlightSet() {
    if (!sel || sel.kind !== "line") return null;
    const ln = project.lines.find((l) => l.id === sel.id);
    if (!ln) return null;
    return new Set(project.lines.filter((l) => l === ln || (ln.group && l.group === ln.group)).map((l) => l.id));
  }

  // Общие углы линий (вершины не в станциях): Map pkey → {x, y}
  function cornerNodes() {
    const stKeys = new Set(project.stations.map((st) => pkey(st)));
    const nodes = new Map();
    for (const l of project.lines) {
      for (const p of l.points) {
        const k = pkey(p);
        if (!stKeys.has(k) && !nodes.has(k)) nodes.set(k, { x: p.x, y: p.y });
      }
    }
    return nodes;
  }

  // Какие углы показывать сейчас. Без выделения линии все углы сразу не рисуем —
  // на крупном масштабе они выглядят как «оставшиеся» точки снятой линии. Видны:
  // углы в NODE_HOVER_PX от курсора, выделенный угол и узлы группы.
  // key — состав набора, по нему mousemove решает, нужна ли перерисовка.
  function visibleNodes() {
    const none = { list: [], key: "" };
    if (tool !== "select" || project.view.zoom * project.grid < 9) return none;
    if (sel && sel.kind === "line") return none;
    if (drag && drag.type !== "node") return none;
    const all = cornerNodes();
    const out = new Map();
    if (nodeHover) {
      const r = NODE_HOVER_PX / project.view.zoom;
      for (const [k, n] of all) if (Math.hypot(n.x - nodeHover.x, n.y - nodeHover.y) <= r) out.set(k, n);
    }
    if (sel && sel.kind === "node") out.set(pkey(sel), { x: sel.x, y: sel.y });
    if (group) for (const k of group.nodes) if (all.has(k)) out.set(k, all.get(k));
    const list = [...out.values()];
    return { list, key: [...out.keys()].sort().join("|") };
  }

  // ключ подсветки, с которым нарисована сцена: выделение меняется без render()
  // (только renderOverlay), и подсветка то не появлялась, то «залипала»
  let hlKey = "";
  function renderOverlay() {
    const hl = highlightSet();
    if ((hl ? [...hl].sort().join("|") : "") !== hlKey && el.svg) { render(); return; }
    const g = el.overlay;
    while (g.firstChild) g.removeChild(g.firstChild);
    const mk = C().el;
    const z = project.view.zoom;
    const ringR = project.style.lineWidth * 2.2;
    if (sel && sel.kind === "station") {
      const st = project.stations.find((s) => s.id === sel.id);
      if (st) mk("circle", { cx: markPos(st).x, cy: markPos(st).y, r: ringR, class: "sc-sel-ring" }, g);
    }
    // Точки редактирования на каждом угле линий. Угол пучка — общая вершина
    // нескольких линий, одна точка двигает их все (moveNode). Вершины в
    // станциях не показываем — там тянется сама станция.
    // Выделена линия — точки только её, там, где она нарисована в пучке, и
    // двигают только её (kind "vertex"). Иначе — общие точки углов.
    const s = 8 / z;
    const stKeys = new Set(project.stations.map((st) => pkey(st)));
    const selLine = sel && sel.kind === "line" ? project.lines.find((l) => l.id === sel.id) : null;
    if (tool === "select" && selLine) {
      nodeKey = "";
      const disp = C().vertexDisplayPoints(project, selLine);
      selLine.points.forEach((q, i) => {
        if (stKeys.has(pkey(q))) return;
        const d = disp[i];
        mk("rect", {
          x: d.x - s / 2, y: d.y - s / 2, width: s, height: s, rx: 1.5 / z,
          class: "sc-handle mine" + (sel.vidx === i ? " active" : ""),
          "data-kind": "vertex", "data-id": selLine.id, "data-idx": i, "stroke-width": 1.5 / z,
        }, g);
      });
    } else {
      // общие углы — только рядом с курсором, выделенный и узлы группы
      const vis = visibleNodes();
      nodeKey = vis.key;
      for (const n of vis.list) {
        const active = (sel && sel.kind === "node" && sel.x === n.x && sel.y === n.y) || (group && group.nodes.has(pkey(n)));
        mk("rect", {
          x: n.x - s / 2, y: n.y - s / 2, width: s, height: s, rx: 1.5 / z,
          class: "sc-handle" + (active ? " active" : ""),
          "data-kind": "node", "data-x": n.x, "data-y": n.y, "stroke-width": 1.5 / z,
        }, g);
      }
    }
    if (group) {
      group.stations.forEach((id) => {
        const st = project.stations.find((x) => x.id === id);
        if (st) mk("circle", { cx: markPos(st).x, cy: markPos(st).y, r: ringR, class: "sc-sel-ring" }, g);
      });
      group.shapes.forEach((id) => {
        const sh = project.shapes.find((x) => x.id === id);
        if (!sh) return;
        const b = C().shapeBox(sh, project.style.fontFamily);
        mk("rect", { x: b.x, y: b.y, width: b.w, height: b.h, class: "sc-shape-box", "stroke-width": 1.5 / z }, g);
      });
    }
    if (sel && sel.kind === "shape") {
      const sh = project.shapes.find((x) => x.id === sel.id);
      if (sh && tool === "select") drawShapeHandles(g, sh);
    }
    if (sel && sel.kind === "badge") {
      for (const { id, lineId } of sel.badges) {
        const bb = badgeBox(id, lineId);
        if (!bb) continue;
        const pd = 3 / z;
        mk("rect", { x: bb.x - pd, y: bb.y - pd, width: bb.w + pd * 2, height: bb.h + pd * 2, rx: 3 / z, class: "sc-shape-box", "stroke-width": 1.5 / z }, g);
      }
    }
    if (sel && sel.kind === "transfer") {
      const tr = project.transfers.find((x) => x.id === sel.id);
      if (tr) tr.stationIds.forEach((id) => {
        const st = project.stations.find((x) => x.id === id);
        if (st) mk("circle", { cx: markPos(st).x, cy: markPos(st).y, r: ringR, class: "sc-sel-ring" }, g);
      });
    }
    if (transferFirst) {
      const st = project.stations.find((x) => x.id === transferFirst);
      if (st) mk("circle", { cx: markPos(st).x, cy: markPos(st).y, r: ringR, class: "sc-sel-ring pending" }, g);
    }
    if (drawing && drawing.points.length) {
      const pts = hoverPt ? [...drawing.points, hoverPt] : drawing.points;
      mk("polyline", {
        points: pts.map((p) => `${p.x},${p.y}`).join(" "), class: "sc-draw-preview",
        "stroke-width": project.style.lineWidth, stroke: drawing.color,
      }, g);
    }
    for (const gd of guides) mk("line", { x1: gd.x1, y1: gd.y1, x2: gd.x2, y2: gd.y2, class: "sc-guide", "stroke-width": 1 / z }, g);
    if (marquee) {
      mk("rect", {
        x: Math.min(marquee.x0, marquee.x1), y: Math.min(marquee.y0, marquee.y1),
        width: Math.abs(marquee.x1 - marquee.x0), height: Math.abs(marquee.y1 - marquee.y0),
        class: "sc-marquee", "stroke-width": 1 / z,
      }, g);
    }
    if (hoverPt && (tool === "line" || tool === "station")) {
      mk("circle", { cx: hoverPt.x, cy: hoverPt.y, r: 4 / z, class: "sc-cursor" }, g);
    }
    if (hoverPt && tool === "terrain") {
      const c = project.terrain.cell;
      const er = terrainPick.erase || (drag && drag.type === "terrain" && drag.erase);
      mk("circle", {
        cx: hoverPt.x, cy: hoverPt.y, r: Math.max(c * 0.5, (terrainPick.size * c) / 2), fill: er ? "rgba(239,68,68,0.08)" : "rgba(14,165,233,0.10)",
        stroke: er ? "#ef4444" : "#0ea5e9", "stroke-width": 1.5 / z, "stroke-dasharray": (4 / z) + " " + (3 / z), "pointer-events": "none",
      }, g);
    }
  }

  // ------------------------------------------------------------
  // Координаты и попадания
  // ------------------------------------------------------------
  function toWorld(evt) {
    const r = el.svg.getBoundingClientRect();
    const v = project.view;
    return { x: (evt.clientX - r.left - v.x) / v.zoom, y: (evt.clientY - r.top - v.y) / v.zoom };
  }
  function hitOf(evt) {
    const node = evt.target && evt.target.closest ? evt.target.closest("[data-kind]") : null;
    if (!node) return null;
    return {
      kind: node.getAttribute("data-kind"), id: node.getAttribute("data-id"), idx: Number(node.getAttribute("data-idx")),
      x: Number(node.getAttribute("data-x")), y: Number(node.getAttribute("data-y")), h: node.getAttribute("data-h"),
      line: node.getAttribute("data-line"),
    };
  }
  const stationAt = (p, tol) => project.stations.find((s) => Math.hypot(s.x - p.x, s.y - p.y) <= tol);

  // Точка на сетке с привязкой к 45° от предыдущей точки и к станциям
  function drawPoint(w) {
    const st = stationAt(w, project.grid * 0.6);
    if (st) return { x: st.x, y: st.y };
    let p = { x: snap(w.x), y: snap(w.y) };
    const prev = drawing && drawing.points[drawing.points.length - 1];
    if (prev) {
      const dx = w.x - prev.x, dy = w.y - prev.y;
      const ang = Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) * (Math.PI / 4);
      const ux = Math.round(Math.cos(ang)), uy = Math.round(Math.sin(ang));
      const k = Math.max(1, Math.round((ux && uy ? Math.max(Math.abs(dx), Math.abs(dy)) : Math.hypot(dx, dy)) / project.grid));
      p = { x: prev.x + ux * k * project.grid, y: prev.y + uy * k * project.grid };
    }
    return p;
  }

  // ------------------------------------------------------------
  // Мышь
  // ------------------------------------------------------------
  let spaceDown = false;

  function clearSelection() { sel = null; group = null; }

  function onMouseDown(e) {
    if (tool === "terrain" && e.button === 2) {
      e.preventDefault();
      startTerrainPaint(e, toWorld(e));
      return;
    }
    // сдвиг: средняя/правая кнопка или пробел
    if (e.button === 1 || e.button === 2 || (e.button === 0 && spaceDown)) {
      e.preventDefault();
      startPan(e);
      return;
    }
    if (e.button !== 0) return;
    const w = toWorld(e);
    const hit = hitOf(e);

    if (tool === "terrain") { startTerrainPaint(e, w); return; }
    if (tool === "line") {
      const p = drawPoint(w);
      if (!drawing) drawing = { points: [], color: PALETTE[project.lines.length % PALETTE.length] };
      const last = drawing.points[drawing.points.length - 1];
      if (!last || last.x !== p.x || last.y !== p.y) drawing.points.push(p);
      renderOverlay();
      return;
    }
    if (tool === "station") { addStationAt(w); return; }
    if (tool === "transfer") {
      if (!hit || hit.kind !== "station") return;
      if (!transferFirst) { transferFirst = hit.id; renderOverlay(); return; }
      if (transferFirst !== hit.id) addTransfer(transferFirst, hit.id);
      transferFirst = null;
      changed();
      return;
    }
    if (SHAPE_TOOLS[tool]) { startShapeCreate(w); return; }

    // select
    if (hit && hit.kind === "shandle") { startShapeHandle(hit); return; }
    // подпись в выделении группы / с Shift — как станция
    if (hit && hit.kind === "label" && (e.shiftKey || (group && group.stations.has(hit.id)))) hit.kind = "station";
    if (!hit) {
      // пустое место: рамка выделения (Shift — добавить к выделенному)
      if (!e.shiftKey) clearSelection();
      marquee = { x0: w.x, y0: w.y, x1: w.x, y1: w.y, add: e.shiftKey };
      drag = { type: "marquee" };
      renderOverlay();
      renderProps();
      return;
    }
    if (e.shiftKey && (hit.kind === "station" || hit.kind === "shape")) {
      toggleInGroup(hit.kind, hit.id);
      return;
    }
    if (group && ((hit.kind === "station" && group.stations.has(hit.id)) || (hit.kind === "shape" && group.shapes.has(hit.id)))) {
      startGroupDrag(e);
      return;
    }
    group = null;
    if (hit.kind === "node") {
      sel = { kind: "node", x: hit.x, y: hit.y };
      startDrag(e, "node");
      renderOverlay();
      renderProps();
      return;
    }
    if (hit.kind === "vertex") {
      sel = { kind: "line", id: hit.id, vidx: hit.idx };
      startDrag(e, "vertex", hit.id);
      renderOverlay();
      renderProps();
      return;
    }
    if (hit.kind === "badge" && hit.line) {
      const badges = sel?.kind === "badge" ? sel.badges : [];
      const selected = badges.find((b) => b.id === hit.id && b.lineId === hit.line);
      const picked = { id: hit.id, lineId: hit.line };
      const next = e.shiftKey ? (selected ? badges.filter((b) => b !== selected) : [...badges, picked])
        : (selected ? badges : [picked]);
      sel = next.length ? { kind: "badge", badges: next } : null;
      group = null;
      renderOverlay();
      renderProps();
      if (!e.shiftKey) startDrag(e, "badge", hit.id, hit.line);
      return;
    }
    if (hit.kind === "label") {
      // подпись двигается сама по себе, выделяется станция
      sel = { kind: "station", id: hit.id };
      renderOverlay();
      renderProps();
      startDrag(e, hit.kind, hit.id);
      return;
    }
    sel = { kind: hit.kind, id: hit.id };
    renderOverlay();
    renderProps();
    if (hit.kind === "station") startDrag(e, "station", hit.id);
    else if (hit.kind === "legend") startDrag(e, "legend", "legend");
    else if (hit.kind === "shape") startDrag(e, "shape", hit.id);
  }

  // ---- Рельеф: кисть по клеткам ----
  function terrainLayer() {
    const t = project.terrain;
    let l = t.layers.find((x) => x.id === terrainPick.layerId);
    if (!l && t.layers.length) { l = t.layers[t.layers.length - 1]; terrainPick.layerId = l.id; }
    return l || null;
  }

  function defaultTerrainName(kind) {
    const base = tt("schemeTerrainKind_" + kind);
    const used = new Set(project.terrain.layers.map((l) => l.name));
    let name = base;
    for (let n = 2; used.has(name); n++) name = base + " " + n;
    return name;
  }

  function setTerrainKind(layer, kind) {
    const oldKey = "schemeTerrainKind_" + layer.kind;
    const oldBase = layer.name.replace(/ \d+$/, "");
    const autoName = oldBase === tt(oldKey) || (typeof I18N !== "undefined"
      && Object.values(I18N).some((strings) => strings[oldKey] === oldBase));
    if (autoName) layer.name = defaultTerrainName(kind);
    layer.kind = kind;
    layer.color = C().TERRAIN_KINDS[kind].color;
    renderProps();
  }

  // новый слой (без записи в историю — это делает вызывающий)
  function createTerrainLayer(kind) {
    const t = project.terrain;
    if (t.layers.length >= C().TERRAIN_MAX_LAYERS) { setStatus(tt("schemeTerrainLayerLimit")); return null; }
    // первый слой — клетка по текущей сетке
    if (!t.layers.length) t.cell = project.grid;
    const def = C().TERRAIN_KINDS[kind] || C().TERRAIN_KINDS.custom;
    let color = def.color;
    if (kind === "custom") {
      const used = new Set(t.layers.map((l) => l.color));
      color = C().TERRAIN_PALETTE.find((c) => !used.has(c)) || C().TERRAIN_PALETTE[t.layers.length % C().TERRAIN_PALETTE.length];
    }
    const l = {
      id: "te-" + uid(), name: defaultTerrainName(kind), kind, color,
      opacity: 1, hidden: false, smooth: def.smooth, border: Object.assign({}, def.border), rle: "",
    };
    t.layers.push(l);
    terrainPick.layerId = l.id;
    return l;
  }
  function addTerrainLayer(kind) {
    const snap = JSON.stringify(project);
    if (!createTerrainLayer(kind)) return;
    undoStack.push(snap);
    if (undoStack.length > HISTORY_LIMIT) undoStack.shift();
    redoStack = [];
    changed();
  }
  function moveTerrainLayer(l, d) {
    const arr = project.terrain.layers, i = arr.indexOf(l), j = i + d;
    if (i < 0 || j < 0 || j >= arr.length) return;
    pushHistory();
    arr.splice(i, 1);
    arr.splice(j, 0, l);
    changed();
  }
  function deleteTerrainLayer(l) {
    pushHistory();
    project.terrain.layers = project.terrain.layers.filter((x) => x !== l);
    if (terrainPick.layerId === l.id) terrainPick.layerId = null;
    changed();
  }
  // клетки под кистью: круг диаметром size клеток с центром в точке мыши
  function brushCells(w) {
    const c = project.terrain.cell, n = terrainPick.size, r = (n * c) / 2;
    const x0 = Math.floor(w.x / c), y0 = Math.floor(w.y / c);
    const out = [[x0, y0]];
    const k = Math.ceil(n / 2) + 1;
    for (let dy = -k; dy <= k; dy++) {
      for (let dx = -k; dx <= k; dx++) {
        if (!dx && !dy) continue;
        const x = x0 + dx, y = y0 + dy;
        if (Math.hypot((x + 0.5) * c - w.x, (y + 0.5) * c - w.y) <= r) out.push([x, y]);
      }
    }
    return out;
  }
  function startTerrainPaint(e, w) {
    const erase = e.button === 2 || terrainPick.erase || e.shiftKey;
    const snap = JSON.stringify(project);
    let l = terrainLayer();
    if (!l) {
      if (erase) return;
      l = createTerrainLayer("water");
      if (!l) return;
    }
    l.hidden = false;
    let others = 0;
    for (const x of project.terrain.layers) if (x !== l) others += C().countCells(x.rle);
    drag = { type: "terrain", layerId: l.id, set: C().cellsOf(l.rle), erase, snapshot: snap, moved: false, lastW: w, others, dirty: false, limited: false };
    paintTerrain(drag, w, w);
    renderProps();
  }
  // мазок от a до b (с шагом в полклетки, чтобы быстрое движение не оставляло дыр)
  function paintTerrain(d, a, b) {
    const C_ = C(), c = project.terrain.cell, R = C_.TERRAIN_RANGE;
    const steps = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / (c / 2)));
    let ch = false;
    for (let i = 0; i <= steps; i++) {
      const p = { x: a.x + ((b.x - a.x) * i) / steps, y: a.y + ((b.y - a.y) * i) / steps };
      for (const [x, y] of brushCells(p)) {
        if (Math.abs(x) > R || Math.abs(y) > R) continue;
        const k = C_.cellKey(x, y);
        if (d.erase) { if (d.set.delete(k)) ch = true; continue; }
        if (d.set.has(k)) continue;
        if (d.set.size + d.others >= C_.TERRAIN_MAX_CELLS) {
          if (!d.limited) { d.limited = true; setStatus(tt("schemeTerrainLimit")); }
          continue;
        }
        d.set.add(k);
        ch = true;
      }
    }
    if (!ch) return;
    if (!d.moved) pushDragHistory(d);
    d.dirty = true;
    // перекодирование и перерисовка — раз в кадр
    if (!terrainRaf) terrainRaf = requestAnimationFrame(() => { terrainRaf = 0; flushTerrain(d); render(); });
  }
  function flushTerrain(d) {
    if (!d.dirty) return;
    const l = project.terrain.layers.find((x) => x.id === d.layerId);
    if (l) l.rle = C().encodeCells(d.set);
    d.dirty = false;
  }

  function terrainFields() {
    const C_ = C(), t = project.terrain;
    const out = [h("div", { class: "scheme-props-title", text: tt("schemePropTerrain") })];
    const modeBtn = (erase, key) => h("button", {
      type: "button", class: "secondary-btn" + (terrainPick.erase === erase ? " active" : ""), text: tt(key),
      onclick: () => { terrainPick.erase = erase; renderProps(); renderOverlay(); },
    });
    out.push(h("div", { class: "scheme-btn-row" }, [modeBtn(false, "schemeTerrainBrush"), modeBtn(true, "schemeTerrainErase")]));
    // размер кисти — настройка инструмента, не правка схемы (без истории)
    const sizeOut = h("span", { class: "scheme-offset-val", text: String(terrainPick.size) });
    const sizeInp = h("input", { type: "range", min: 1, max: 12, step: 1, value: terrainPick.size });
    sizeInp.addEventListener("input", () => { terrainPick.size = Number(sizeInp.value) || 1; sizeOut.textContent = sizeInp.value; renderOverlay(); });
    out.push(field("schemeTerrainSize", h("span", { class: "scheme-slider" }, [sizeInp, sizeOut])));
    out.push(h("div", { class: "scheme-props-title", text: tt("schemeTerrainLayers") }));
    const active = terrainLayer();
    if (!t.layers.length) out.push(h("p", { class: "hint small", text: tt("schemeTerrainEmpty") }));
    // сверху — верхний слой (рисуется последним)
    [...t.layers].reverse().forEach((l) => {
      const i = t.layers.indexOf(l);
      out.push(h("div", {
        class: "scheme-terrain-row" + (l === active ? " active" : "") + (l.hidden ? " is-hidden" : ""),
        onclick: (e) => { if (e.target.closest("button,input")) return; terrainPick.layerId = l.id; renderProps(); },
      }, [
        h("button", {
          type: "button", class: "icon-btn scheme-eye" + (l.hidden ? " off" : ""), title: tt("schemeTerrainToggle"),
          onclick: () => { pushHistory(); l.hidden = !l.hidden; changed(); },
        }, [eyeIcon(!!l.hidden)]),
        bindEdit(h("input", { type: "color", value: l.color, title: tt("schemeFieldColor") }), (v) => { l.color = v; }),
        h("span", { class: "scheme-terrain-name", text: l.name || tt("schemeTerrainKind_" + l.kind), title: l.name }),
        h("button", { type: "button", class: "icon-btn", text: "▲", title: tt("schemeTerrainUp"), disabled: i === t.layers.length - 1, onclick: () => moveTerrainLayer(l, 1) }),
        h("button", { type: "button", class: "icon-btn", text: "▼", title: tt("schemeTerrainDown"), disabled: i === 0, onclick: () => moveTerrainLayer(l, -1) }),
        h("button", { type: "button", class: "icon-btn", text: "×", title: tt("schemeTerrainDelete"), onclick: () => deleteTerrainLayer(l) }),
      ]));
    });
    out.push(h("div", { class: "scheme-btn-row" }, C_.TERRAIN_KIND_LIST.map((k) => button("schemeTerrainAdd_" + k, () => addTerrainLayer(k)))));
    if (active) {
      const l = active;
      out.push(
        h("div", { class: "scheme-props-title", text: tt("schemeTerrainLayer") }),
        field("schemeFieldName", textInput(l.name, (v) => { l.name = v.slice(0, 80); })),
        field("schemeTerrainKind", selectInput(l.kind, C_.TERRAIN_KIND_LIST.map((k) => [k, tt("schemeTerrainKind_" + k)]), (v) => setTerrainKind(l, v))),
        field("schemeFieldColor", colorInput(l.color, (v) => { l.color = v; })),
        field("schemeFieldOpacity", slider(l.opacity, 0.05, 1, 0.05, (v) => { l.opacity = v; })),
        field("schemeTerrainSmooth", slider(l.smooth, 0, 1, 0.1, (v) => { l.smooth = v; })),
        field("schemeTerrainBorder", optColor(l.border.color, "#64748b", (v) => { l.border.color = v; if (v && !l.border.width) l.border.width = 1.5; })),
        field("schemeTerrainBorderW", slider(l.border.width, 0, 10, 0.5, (v) => { l.border.width = v; })),
        field("schemeFieldDash", selectInput(l.border.dash, C_.TERRAIN_DASHES.map((d) => [d, tt("schemeDash_" + d)]), (v) => { l.border.dash = v; })),
        h("p", { class: "hint small", text: tt("schemeTerrainCells", { n: C_.countCells(l.rle), max: C_.TERRAIN_MAX_CELLS }) }),
      );
    }
    out.push(h("p", { class: "hint small", text: tt("schemeTerrainLabelHint") }));
    return out;
  }

  function startPan(e) {
    drag = { type: "pan", lastX: e.clientX, lastY: e.clientY };
    el.svg.classList.add("panning");
  }

  // ---- Группа (выделение рамкой / Shift+клик) ----
  function groupSize(g) { return g ? g.stations.size + g.nodes.size + g.shapes.size : 0; }

  function toggleInGroup(kind, id) {
    if (!group) {
      group = { stations: new Set(), nodes: new Set(), shapes: new Set() };
      if (sel && sel.kind === "station") group.stations.add(sel.id);
      else if (sel && sel.kind === "shape") group.shapes.add(sel.id);
    }
    const set = kind === "station" ? group.stations : group.shapes;
    if (set.has(id)) set.delete(id); else set.add(id);
    sel = groupSize(group) ? { kind: "group" } : null;
    if (!groupSize(group)) group = null;
    renderOverlay();
    renderProps();
  }

  function finishMarquee() {
    const m = marquee;
    marquee = null;
    const x0 = Math.min(m.x0, m.x1), x1 = Math.max(m.x0, m.x1), y0 = Math.min(m.y0, m.y1), y1 = Math.max(m.y0, m.y1);
    if ((x1 - x0) * project.view.zoom < 4 && (y1 - y0) * project.view.zoom < 4) {
      renderOverlay();
      renderProps();
      return;
    }
    const g = { stations: new Set(), nodes: new Set(), shapes: new Set() };
    if (m.add) {
      if (group) { group.stations.forEach((i) => g.stations.add(i)); group.nodes.forEach((i) => g.nodes.add(i)); group.shapes.forEach((i) => g.shapes.add(i)); }
      else if (sel && sel.kind === "station") g.stations.add(sel.id);
      else if (sel && sel.kind === "shape") g.shapes.add(sel.id);
    }
    const inside = (x, y) => x >= x0 && x <= x1 && y >= y0 && y <= y1;
    const stKeys = new Set();
    for (const st of project.stations) { stKeys.add(pkey(st)); if (inside(st.x, st.y)) g.stations.add(st.id); }
    for (const l of project.lines) for (const q of l.points) if (!stKeys.has(pkey(q)) && inside(q.x, q.y)) g.nodes.add(pkey(q));
    for (const sh of project.shapes) {
      const b = C().shapeBox(sh, project.style.fontFamily);
      if (inside(b.x + b.w / 2, b.y + b.h / 2)) g.shapes.add(sh.id);
    }
    if (g.stations.size === 1 && !g.nodes.size && !g.shapes.size) { sel = { kind: "station", id: [...g.stations][0] }; group = null; }
    else if (g.shapes.size === 1 && !g.nodes.size && !g.stations.size) { sel = { kind: "shape", id: [...g.shapes][0] }; group = null; }
    else if (groupSize(g)) { group = g; sel = { kind: "group" }; }
    else { group = null; sel = null; }
    renderOverlay();
    renderProps();
  }

  function startGroupDrag(e) {
    drag = {
      type: "group", start: toWorld(e), snapshot: JSON.stringify(project), moved: false, dx: 0, dy: 0,
      stations: new Set(group.stations), nodes: new Set(group.nodes), shapes: new Set(group.shapes),
    };
  }

  // Сдвиг группы от исходного состояния (снимок) на (dx, dy)
  function applyGroupMove(d, dx, dy) {
    project = C().normalize(JSON.parse(d.snapshot));
    const moves = new Map(); // ключ позиции → множество линий (null = все)
    for (const id of d.stations) {
      const st = project.stations.find((x) => x.id === id);
      if (!st) continue;
      moves.set(pkey(st), new Set([...st.lineIds, ...(st.passLineIds || [])]));
    }
    for (const k of d.nodes) moves.set(k, null);
    for (const l of project.lines) {
      const idx = [];
      l.points.forEach((q, i) => {
        const ls = moves.get(pkey(q));
        if (ls === undefined) return;
        if (ls === null || ls.has(l.id)) idx.push(i);
      });
      idx.forEach((i) => { l.points[i] = { x: l.points[i].x + dx, y: l.points[i].y + dy }; });
    }
    for (const id of d.stations) {
      const st = project.stations.find((x) => x.id === id);
      if (st) { st.x += dx; st.y += dy; }
    }
    for (const id of d.shapes) {
      const sh = project.shapes.find((x) => x.id === id);
      if (sh) { sh.x += dx; sh.y += dy; }
    }
    group.nodes = new Set([...d.nodes].map((k) => { const [x, y] = k.split(",").map(Number); return pkey({ x: x + dx, y: y + dy }); }));
  }

  // ---- Фигуры ----
  function defaultShape(type, x, y) {
    const base = { id: "sh-" + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), type, x, y };
    if (type === "rect" || type === "ellipse") return C().normalizeShape(Object.assign(base, { w: 2, h: 2, fill: "#dbeafe", stroke: "#2563eb", strokeW: 2 }));
    if (type === "line") return C().normalizeShape(Object.assign(base, { w: 0, h: 0, stroke: "#111827", strokeW: 3, fill: "none" }));
    if (type === "icon") {
      const size = project.grid * 2;
      const dflt = iconPick.img ? "#334155" : (window.MapIcons ? window.MapIcons.colorOf(iconPick.icon) : "#334155");
      return C().normalizeShape(Object.assign(base, { x: x - size / 2, y: y - size / 2, w: size, h: size, layer: "front" }, iconPick, { fill: iconPick.fill || dflt }));
    }
    return C().normalizeShape(Object.assign(base, { text: tt("schemeNewText"), fill: "#111827", stroke: "none", fontSize: 18 }));
  }

  function startShapeCreate(w) {
    const type = SHAPE_TOOLS[tool];
    const snapshot = JSON.stringify(project);
    const sh = defaultShape(type, Math.round(w.x), Math.round(w.y));
    undoStack.push(snapshot);
    if (undoStack.length > HISTORY_LIMIT) undoStack.shift();
    redoStack = [];
    project.shapes.push(sh);
    clearSelection();
    sel = { kind: "shape", id: sh.id };
    if (type === "icon") {
      setTool("select");
      changed();
      return;
    }
    if (type === "text") {
      setTool("select");
      changed();
      askText(tt("schemeAskText"), sh.text, (v) => { sh.text = v; changed(); }, true);
      return;
    }
    drag = { type: "shapeCreate", id: sh.id, start: { x: sh.x, y: sh.y }, moved: false };
    render();
  }

  function updateShapeCreate(d, w, e) {
    const sh = project.shapes.find((x) => x.id === d.id);
    if (!sh) return;
    let dx = w.x - d.start.x, dy = w.y - d.start.y;
    if (sh.type === "line") {
      if (e.shiftKey) {
        const ang = Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) * (Math.PI / 4), l = Math.hypot(dx, dy);
        dx = Math.cos(ang) * l; dy = Math.sin(ang) * l;
      }
      sh.w = Math.round(dx); sh.h = Math.round(dy);
    } else {
      if (e.shiftKey) { const m = Math.max(Math.abs(dx), Math.abs(dy)); dx = Math.sign(dx || 1) * m; dy = Math.sign(dy || 1) * m; }
      sh.x = Math.round(Math.min(d.start.x, d.start.x + dx));
      sh.y = Math.round(Math.min(d.start.y, d.start.y + dy));
      sh.w = Math.max(2, Math.round(Math.abs(dx)));
      sh.h = Math.max(2, Math.round(Math.abs(dy)));
    }
    d.moved = true;
    render();
  }

  function finishShapeCreate(d) {
    const sh = project.shapes.find((x) => x.id === d.id);
    if (sh) {
      const tiny = sh.type === "line" ? Math.hypot(sh.w, sh.h) < 6 : sh.w < 6 && sh.h < 6;
      if (tiny) {
        if (sh.type === "line") { sh.w = 120; sh.h = 0; } else { sh.w = 140; sh.h = 80; }
      }
    }
    setTool("select");
    changed();
  }

  function startShapeHandle(hit) {
    const sh = project.shapes.find((x) => x.id === (sel && sel.id));
    if (!sh) return;
    drag = {
      type: "shapeHandle", id: sh.id, h: hit.h, snapshot: JSON.stringify(project), moved: false,
      box0: { x: sh.x, y: sh.y, w: sh.w, h: sh.h }, rot: sh.rot,
    };
  }

  function applyShapeHandle(d, w, e) {
    const sh = project.shapes.find((x) => x.id === d.id);
    if (!sh) return;
    const b0 = d.box0;
    if (sh.type === "line") {
      if (d.h === "p1") { const ex = b0.x + b0.w, ey = b0.y + b0.h; sh.x = Math.round(w.x); sh.y = Math.round(w.y); sh.w = ex - sh.x; sh.h = ey - sh.y; }
      else { sh.w = Math.round(w.x) - b0.x; sh.h = Math.round(w.y) - b0.y; }
      return;
    }
    const c0 = { x: b0.x + b0.w / 2, y: b0.y + b0.h / 2 };
    if (d.h === "rot") {
      let a = (Math.atan2(w.y - c0.y, w.x - c0.x) * 180) / Math.PI + 90;
      if (e.shiftKey) a = Math.round(a / 15) * 15;
      sh.rot = Math.round(((a + 540) % 360) - 180);
      return;
    }
    const q = rotPt(w, c0, -d.rot);
    let x1 = b0.x, y1 = b0.y, x2 = b0.x + b0.w, y2 = b0.y + b0.h;
    if (e && e.shiftKey && d.h.length === 2 && b0.w > 0 && b0.h > 0) {
      // Shift + угловая ручка: пропорции box0 сохраняются, противоположный
      // угол неподвижен; ведущая ось — та, где курсор ушёл дальше (в долях)
      const sx = d.h.includes("w") ? -1 : 1, sy = d.h.includes("n") ? -1 : 1;
      const ax = sx < 0 ? x2 : x1, ay = sy < 0 ? y2 : y1;
      const kMin = 4 / Math.min(b0.w, b0.h);
      const k = Math.max(kMin, (q.x - ax) * sx / b0.w, (q.y - ay) * sy / b0.h);
      const nw = Math.max(4, Math.round(b0.w * k)), nh = Math.max(4, Math.round(b0.h * k));
      if (sx < 0) x1 = ax - nw; else x2 = ax + nw;
      if (sy < 0) y1 = ay - nh; else y2 = ay + nh;
    } else {
      if (d.h.includes("w")) x1 = Math.min(q.x, x2 - 4);
      if (d.h.includes("e")) x2 = Math.max(q.x, x1 + 4);
      if (d.h.includes("n")) y1 = Math.min(q.y, y2 - 4);
      if (d.h.includes("s")) y2 = Math.max(q.y, y1 + 4);
    }
    const nc = rotPt({ x: (x1 + x2) / 2, y: (y1 + y2) / 2 }, c0, d.rot);
    sh.w = Math.round(x2 - x1);
    sh.h = Math.round(y2 - y1);
    sh.x = Math.round(nc.x - sh.w / 2);
    sh.y = Math.round(nc.y - sh.h / 2);
  }

  // Станция, лежащая на отрезке своей линии (а не в вершине), встраивается
  // в неё вершиной — иначе при перетаскивании линия за ней не пойдёт
  function anchorStation(s, includePasses = false) {
    for (const l of project.lines) {
      if (!(s.lineIds.includes(l.id) || (includePasses && s.passLineIds.includes(l.id))) || l.points.some((q) => q.x === s.x && q.y === s.y)) continue;
      const near = C().nearestOnPolyline(l.points, s);
      if (near && near.dist < 1) insertPoint(l, near.seg + 1, { x: s.x, y: s.y });
    }
  }

  // Вставка/удаление вершины с поддержкой полос по отрезкам (lanes):
  // новый отрезок наследует полосу разбитого, при удалении остаётся левая
  function insertPoint(line, idx, p) {
    line.points.splice(idx, 0, p);
    if (line.lanes && line.lanes.length) {
      const d = Math.max(0, Math.min(idx - 1, line.lanes.length - 1));
      line.lanes.splice(d, 0, line.lanes[d]);
    }
  }
  function removePoint(line, idx) {
    line.points.splice(idx, 1);
    if (line.lanes && line.lanes.length) line.lanes.splice(Math.min(idx, line.lanes.length - 1), 1);
  }

  // Автоподпись → ручная: направление, которое выбрал авторазмещатель, и
  // его «дальний» отступ как сдвиг — подпись остаётся на месте
  function freezeLabel(st) {
    const lay = lastDrawn && lastDrawn.labels && lastDrawn.labels.get(st.id);
    const geo = lastDrawn && lastDrawn.geos && lastDrawn.geos.get(st.id);
    if (!lay || !geo) { st.label.pos = "e"; return; }
    const vx = lay.ax - geo.c.x, vy = lay.ay - geo.c.y;
    let best = "e", bd = -Infinity;
    for (const k of C().LABEL_POS) {
      if (k === "auto") continue;
      const d = C().DIRS[k], l = Math.hypot(d[0], d[1]) || 1;
      const dot = (vx * d[0] + vy * d[1]) / l;
      if (dot > bd) { bd = dot; best = k; }
    }
    const d = C().DIRS[best], l = Math.hypot(d[0], d[1]) || 1;
    st.label.pos = best;
    st.label.angle = lay.angle || 0;
    st.label.dx = Math.round((d[0] / l) * (lay.far || 0));
    st.label.dy = Math.round((d[1] / l) * (lay.far || 0));
  }

  /**
   * Привязка при перетаскивании, как в графических редакторах: координата
   * x или y «прилипает» к другой станции / углу линии в кадре (порог 8 px
   * экрана), а станция и угол — ещё и к диагонали 45° от соседних по линии
   * вершин, чтобы перегон получался ровным. Направляющие (guides) рисует
   * overlay. Alt — без привязки (только сетка).
   */
  function smartSnap(raw, d, e) {
    guides = [];
    const gridObj = d.type === "station" || d.type === "node" || d.type === "vertex";
    const p = gridObj ? { x: snap(raw.x), y: snap(raw.y) } : { x: Math.round(raw.x), y: Math.round(raw.y) };
    if ((e && e.altKey) || !(gridObj || d.type === "shape" || d.type === "legend")) return p;
    const v = project.view, z = v.zoom, T = 8 / z;
    const r = el.svg.getBoundingClientRect();
    const vx0 = -v.x / z, vy0 = -v.y / z, vx1 = vx0 + r.width / z, vy1 = vy0 + r.height / z;
    const self = d.last ? pkey(d.last) : "";
    const pts = new Map();
    const take = (q) => {
      const k = pkey(q);
      if (k !== self && q.x >= vx0 && q.x <= vx1 && q.y >= vy0 && q.y <= vy1) pts.set(k, q);
    };
    project.stations.forEach(take);
    project.lines.forEach((l) => l.points.forEach(take));
    let bx = null, by = null;
    for (const q of pts.values()) {
      if (Math.abs(raw.x - q.x) < T && (!bx || Math.abs(raw.x - q.x) < Math.abs(raw.x - bx.x))) bx = q;
      if (Math.abs(raw.y - q.y) < T && (!by || Math.abs(raw.y - q.y) < Math.abs(raw.y - by.y))) by = q;
    }
    if (bx) p.x = bx.x;
    if (by) p.y = by.y;
    // соседи по линиям — для диагонали
    const nbs = [];
    if (gridObj && d.last) {
      for (const l of project.lines) {
        l.points.forEach((q, i) => {
          if (q.x !== d.last.x || q.y !== d.last.y) return;
          if (d.type === "vertex" && (l.id !== d.id || i !== (sel && sel.vidx))) return;
          for (const n of [l.points[i - 1], l.points[i + 1]]) if (n && (n.x !== q.x || n.y !== q.y)) nbs.push(n);
        });
      }
    }
    let diag = null;
    if (!(bx && by)) {
      for (const n of nbs) {
        for (const sg of [1, -1]) {
          const dist = Math.abs((raw.y - n.y) - sg * (raw.x - n.x)) / Math.SQRT2;
          if (dist >= T || (diag && dist >= diag.dist)) continue;
          let q;
          if (bx) q = { x: p.x, y: n.y + sg * (p.x - n.x) };
          else if (by) q = { x: n.x + sg * (p.y - n.y), y: p.y };
          else {
            const t = Math.round(((raw.x - n.x) + sg * (raw.y - n.y)) / 2 / project.grid) * project.grid;
            q = { x: n.x + t, y: n.y + sg * t };
          }
          diag = { dist, n, q };
        }
      }
    }
    if (diag) { p.x = diag.q.x; p.y = diag.q.y; guides.push({ x1: diag.n.x, y1: diag.n.y, x2: p.x, y2: p.y }); }
    if (bx) guides.push({ x1: bx.x, y1: bx.y, x2: p.x, y2: p.y });
    if (by) guides.push({ x1: by.x, y1: by.y, x2: p.x, y2: p.y });
    return p;
  }

  /**
   * Масштаб схемы (раздвинуть / сжать): все координаты и ШАГ СЕТКИ
   * умножаются на f — станции остаются в узлах (новой) сетки, прямые и 45°
   * остаются точными, толщина линий и подписи не меняются. Вид сдвигается
   * так, чтобы центр схемы остался на месте экрана. mtrMeta (масштаб,
   * сетка, карта сжатия) — на тот же множитель, чтобы пересборка клала новые
   * станции в ту же систему.
   */
  function scaleMap(f) {
    // Сетка остаётся прежней: карта растягивается / сжимается ОТНОСИТЕЛЬНО неё
    // (плотную схему можно «раздвинуть» на холсте; ширина линий и подписи не меняются)
    const b = C().bounds(project);
    const v = project.view;
    // Только целые кратные: тогда всё остаётся в узлах сетки, а прямые и 45° —
    // точными. Дробный масштаб с округлением к сетке превращал диагонали в
    // ступеньки и добавлял лишние узлы.
    const g = project.grid;
    const cells = [];
    project.stations.forEach((s) => cells.push(s.x / g, s.y / g));
    project.lines.forEach((l) => l.points.forEach((q) => cells.push(q.x / g, q.y / g)));
    const exact = cells.every((c) => Math.abs(c * f - Math.round(c * f)) < 1e-6);
    const tc = project.terrain.cell * f;
    if (!exact || tc < 1 || tc > 1000) { setStatus(tt("schemeMapScaleLimit")); return; }
    pushHistory();
    // рельеф: клетки остаются теми же, меняется их размер
    project.terrain.cell = tc;
    project.stations.forEach((s) => { s.x = Math.round(s.x * f / g) * g; s.y = Math.round(s.y * f / g) * g; });
    project.lines.forEach((l) => { l.points = l.points.map((q) => ({ x: Math.round(q.x * f / g) * g, y: Math.round(q.y * f / g) * g })); });
    project.shapes.forEach((sh) => { sh.x *= f; sh.y *= f; sh.w *= f; sh.h *= f; });
    project.legend.x *= f; project.legend.y *= f;
    const m = project.mtrMeta;
    if (m) {
      m.scale *= f;
      if (m.cmp) for (const ax of [m.cmp.x, m.cmp.y]) { ax.xs = ax.xs.map((x) => x * f); ax.ys = ax.ys.map((y) => y * f); }
    }
    if (b) {
      const cx = (b.minX + b.maxX) / 2, cy = (b.minY + b.maxY) / 2;
      v.x -= cx * (f - 1) * v.zoom;
      v.y -= cy * (f - 1) * v.zoom;
    }
    clearSelection();
    changed();
    applyView();
  }

  function startDrag(e, type, id, lineId) {
    const w = toWorld(e);
    let orig;
    if (type === "station") { const s = project.stations.find((x) => x.id === id); orig = { x: s.x, y: s.y }; }
    else if (type === "node") orig = { x: sel.x, y: sel.y };
    else if (type === "vertex") { const q = project.lines.find((l) => l.id === id).points[sel.vidx]; orig = { x: q.x, y: q.y }; }
    else if (type === "shape") { const s = project.shapes.find((x) => x.id === id); orig = { x: s.x, y: s.y }; }
    else if (type === "label") { const s = project.stations.find((x) => x.id === id); orig = { x: s.label.dx, y: s.label.dy }; }
    else if (type === "badge") { const s = project.stations.find((x) => x.id === id); orig = badgeOffset(s.badge, lineId); }
    else orig = { x: project.legend.x, y: project.legend.y };
    drag = { type, id, start: w, orig, last: orig, snapshot: JSON.stringify(project), moved: false };
    if (type === "badge") {
      drag.badges = badgeTargets().map(({ st, line }) => ({ badge: st.badge, id: line.id, offset: badgeOffset(st.badge, line.id) }));
    }
  }

  // Угол линий: все вершины всех линий в этой точке двигаются вместе
  function moveNode(from, to) {
    for (const l of project.lines) {
      l.points.forEach((p, i) => { if (p.x === from.x && p.y === from.y) l.points[i] = { x: to.x, y: to.y }; });
    }
  }

  function pushDragHistory(d) {
    undoStack.push(d.snapshot);
    if (undoStack.length > HISTORY_LIMIT) undoStack.shift();
    redoStack = [];
    d.moved = true;
  }

  function onMouseMove(e) {
    if (drag && drag.type === "pan") {
      // Wheel zoom can shift the view between mouse moves.
      project.view.x += e.clientX - drag.lastX;
      project.view.y += e.clientY - drag.lastY;
      drag.lastX = e.clientX;
      drag.lastY = e.clientY;
      applyView();
      return;
    }
    const w = toWorld(e);
    // углы по наведению: пока тянем угол — следим за курсором без отдельной
    // перерисовки (её делает render()); без drag — только если набор углов изменился
    nodeHover = drag || (el.svg.contains(e.target) && tool === "select") ? w : null;
    if (drag) {
      if (drag.type === "marquee") { marquee.x1 = w.x; marquee.y1 = w.y; renderOverlay(); return; }
      if (drag.type === "terrain") { paintTerrain(drag, drag.lastW, w); drag.lastW = w; hoverPt = w; renderOverlay(); return; }
      if (drag.type === "shapeCreate") { updateShapeCreate(drag, w, e); return; }
      if (drag.type === "shapeHandle") {
        if (!drag.moved) pushDragHistory(drag);
        applyShapeHandle(drag, w, e);
        render();
        return;
      }
      if (drag.type === "group") {
        const onlyShapes = !drag.stations.size && !drag.nodes.size;
        const step = onlyShapes ? 1 : project.grid;
        const dx = Math.round((w.x - drag.start.x) / step) * step, dy = Math.round((w.y - drag.start.y) / step) * step;
        if (dx === drag.dx && dy === drag.dy) return;
        if (!drag.moved) pushDragHistory(drag);
        drag.dx = dx; drag.dy = dy;
        applyGroupMove(drag, dx, dy);
        render();
        return;
      }
      if (!drag.moved && drag.type === "label") {
        // автоподпись при первом сдвиге фиксируется в том положении, где стоит
        const st = project.stations.find((x) => x.id === drag.id);
        if (st.label.pos === "auto") {
          pushDragHistory(drag);
          freezeLabel(st);
          drag.orig = { x: st.label.dx, y: st.label.dy };
          drag.last = drag.orig;
        }
      }
      const raw = { x: drag.orig.x + (w.x - drag.start.x), y: drag.orig.y + (w.y - drag.start.y) };
      const np = smartSnap(raw, drag, e);
      if (np.x === drag.last.x && np.y === drag.last.y) { renderOverlay(); return; }
      if (!drag.moved) {
        pushDragHistory(drag);
        if (drag.type === "station") anchorStation(project.stations.find((x) => x.id === drag.id));
      }
      if (drag.type === "station") moveStation(drag.id, drag.last, np);
      else if (drag.type === "node") { moveNode(drag.last, np); sel = { kind: "node", x: np.x, y: np.y }; }
      else if (drag.type === "vertex") {
        // у объединённой группы геометрия одна: вершина двигается во всех её линиях сразу
        const ln = project.lines.find((l) => l.id === drag.id);
        const from = ln.points[sel.vidx];
        ln.points[sel.vidx] = np;
        if (ln.group) {
          project.lines.forEach((l) => {
            if (l === ln || l.group !== ln.group) return;
            l.points.forEach((q, i) => { if (q.x === from.x && q.y === from.y) l.points[i] = { x: np.x, y: np.y }; });
          });
        }
      }
      else if (drag.type === "shape") { const sh = project.shapes.find((x) => x.id === drag.id); sh.x = np.x; sh.y = np.y; }
      else if (drag.type === "label") { const st = project.stations.find((x) => x.id === drag.id); st.label.dx = np.x; st.label.dy = np.y; }
      else if (drag.type === "badge") {
        const dx = np.x - drag.orig.x, dy = np.y - drag.orig.y;
        for (const { badge, id, offset } of drag.badges) setBadgeOffset(badge, id, { x: offset.x + dx, y: offset.y + dy });
      }
      else { project.legend.x = np.x; project.legend.y = np.y; }
      drag.last = np;
      render();
      return;
    }
    if (tool === "line" || tool === "station") {
      hoverPt = tool === "line" ? drawPoint(w) : { x: snap(w.x), y: snap(w.y) };
      renderOverlay();
    } else if (tool === "terrain") {
      hoverPt = w;
      renderOverlay();
    } else if (tool === "select" && visibleNodes().key !== nodeKey) renderOverlay();
  }

  function onMouseUp() {
    if (!drag) return;
    const d = drag;
    drag = null;
    if (guides.length) { guides = []; renderOverlay(); }
    el.svg.classList.remove("panning");
    if (d.type === "marquee") { finishMarquee(); return; }
    if (d.type === "shapeCreate") { finishShapeCreate(d); return; }
    if (d.type === "terrain") {
      if (terrainRaf) { cancelAnimationFrame(terrainRaf); terrainRaf = 0; }
      flushTerrain(d);
      if (d.moved) render();
    }
    if (d.moved || d.type === "pan") { renderProps(); scheduleSave(); }
  }

  function onWheel(e) {
    e.preventDefault();
    const r = el.svg.getBoundingClientRect();
    const v = project.view;
    const mx = e.clientX - r.left, my = e.clientY - r.top;
    const k = Math.exp(-e.deltaY * 0.0015);
    const z = Math.max(0.03, Math.min(8, v.zoom * k));
    v.x = mx - ((mx - v.x) / v.zoom) * z;
    v.y = my - ((my - v.y) / v.zoom) * z;
    v.zoom = z;
    applyView();
    renderOverlay();
    scheduleSave();
  }

  // Небольшое окно ввода поверх холста (prompt() в Electron недоступен)
  let askBox = null;
  function askText(label, value, apply, multiline) {
    if (askBox) askBox.remove();
    const input = multiline ? h("textarea", { rows: "4" }) : h("input", { type: "text" });
    input.value = value || "";
    const close = () => { if (askBox) { askBox.remove(); askBox = null; } };
    const ok = () => { const v = input.value; close(); apply(v); };
    askBox = h("div", { class: "scheme-ask" }, [
      h("div", { class: "scheme-ask-label", text: label }),
      input,
      h("div", { class: "scheme-ask-btns" }, [
        h("button", { type: "button", text: tt("schemeAskOk"), onclick: ok }),
        h("button", { type: "button", class: "secondary-btn", text: tt("schemeAskCancel"), onclick: close }),
      ]),
    ]);
    input.addEventListener("keydown", (e) => {
      e.stopPropagation();
      if (e.key === "Escape") close();
      else if (e.key === "Enter" && (!multiline || e.ctrlKey)) { e.preventDefault(); ok(); }
    });
    el.canvasBox.appendChild(askBox);
    // Фокус — после текущего события: инструмент «Текст» открывает окно прямо в
    // mousedown, и стандартное действие мыши сразу уводило фокус с поля
    const focusIt = () => { if (askBox && askBox.contains(input)) { input.focus(); input.select(); } };
    focusIt();
    setTimeout(focusIt, 0);
    setTimeout(focusIt, 60);
  }

  function renameSelection() {
    if (sel && sel.kind === "badge") { editBadgeNumber(); return; }
    if (sel && sel.kind === "station") {
      const st = project.stations.find((s) => s.id === sel.id);
      if (st) askText(tt("schemeAskStation"), st.name, (v) => { pushHistory(); st.name = v; changed(); }, true);
    } else if (sel && sel.kind === "line") {
      const l = project.lines.find((x) => x.id === sel.id);
      if (l) askText(tt("schemeAskLine"), l.name, (v) => { pushHistory(); l.name = v; changed(); });
    } else if (sel && sel.kind === "shape") {
      const sh = project.shapes.find((x) => x.id === sel.id);
      if (sh && sh.type === "text") askText(tt("schemeAskText"), sh.text, (v) => { pushHistory(); sh.text = v; changed(); }, true);
    }
  }

  function onDblClick(e) {
    const hit = hitOf(e);
    if (tool === "line") { finishLine(); return; }
    if (!hit || tool !== "select") return;
    if (hit.kind === "label") { sel = { kind: "station", id: hit.id }; group = null; renameSelection(); return; }
    if (hit.kind === "badge" && hit.line && !e.shiftKey) {
      sel = { kind: "badge", badges: [{ id: hit.id, lineId: hit.line }] };
      group = null;
      renderOverlay();
      renderProps();
      editBadgeNumber();
      return;
    }
    if (hit.kind === "station") {
      const st = project.stations.find((s) => s.id === hit.id);
      if (!st) return;
      const onLabel = e.target.closest && e.target.closest(".sc-label");
      // двойной клик по подписи (или по станции без данных MTR) — переименование,
      // по значку станции MTR — её расписание
      if (onLabel || !st.mtrStationId) { sel = { kind: "station", id: st.id }; group = null; renameSelection(); }
      else openStation(st.mtrStationId);
      return;
    }
    if (hit.kind === "shape") {
      const sh = project.shapes.find((x) => x.id === hit.id);
      if (sh && sh.type === "text") { sel = { kind: "shape", id: sh.id }; group = null; renameSelection(); }
      return;
    }
    if (hit.kind === "line") insertVertex(hit.id, toWorld(e));
  }

  // ---- Копирование стиля ----
  const STYLE_KEYS = {
    station: ["style", "fill", "stroke", "strokeW", "size", "labelSize", "labelColor", "fontFamily", "markerRotation"],
    line: ["color", "width", "dash", "offset"],
    shape: ["fill", "stroke", "strokeW", "opacity", "dash", "rx", "fontSize", "bold", "align", "italic", "font", "lineH", "letterSp", "fontFamily"],
  };
  function selectedObject() {
    if (!sel) return null;
    if (sel.kind === "station") { const o = project.stations.find((s) => s.id === sel.id); return o && { kind: "station", o }; }
    if (sel.kind === "line") { const o = project.lines.find((s) => s.id === sel.id); return o && { kind: "line", o }; }
    if (sel.kind === "shape") { const o = project.shapes.find((s) => s.id === sel.id); return o && { kind: "shape", o }; }
    return null;
  }
  function copyStyle() {
    let src = selectedObject();
    if (!src && group) {
      const id = [...group.stations][0];
      if (id) src = { kind: "station", o: project.stations.find((s) => s.id === id) };
    }
    if (!src) return;
    styleClip = { kind: src.kind, props: {} };
    STYLE_KEYS[src.kind].forEach((k) => { styleClip.props[k] = src.o[k]; });
    setStatus(tt("schemeStyleCopied"));
    renderProps();
  }
  function pasteStyle() {
    if (!styleClip) return;
    const targets = [];
    const one = selectedObject();
    if (one && one.kind === styleClip.kind) targets.push(one.o);
    if (group) {
      if (styleClip.kind === "station") group.stations.forEach((id) => { const o = project.stations.find((s) => s.id === id); if (o) targets.push(o); });
      if (styleClip.kind === "shape") group.shapes.forEach((id) => { const o = project.shapes.find((s) => s.id === id); if (o) targets.push(o); });
    }
    if (!targets.length) { setStatus(tt("schemeStyleNoTarget")); return; }
    pushHistory();
    targets.forEach((o) => { Object.assign(o, JSON.parse(JSON.stringify(styleClip.props))); if (styleClip.kind === "line") shareGroupProps(o); });
    changed();
    setStatus(tt("schemeStylePasted", { n: targets.length }));
  }

  // ------------------------------------------------------------
  // Правки
  // ------------------------------------------------------------
  function moveStation(id, from, to) {
    const st = project.stations.find((s) => s.id === id);
    if (!st) return;
    for (const l of project.lines) {
      if (!st.lineIds.includes(l.id)) continue;
      l.points.forEach((p, i) => { if (p.x === from.x && p.y === from.y) l.points[i] = { x: to.x, y: to.y }; });
    }
    st.x = to.x;
    st.y = to.y;
  }

  // Выстроить выделенные станции по прямой между двумя крайними: остальные
  // проецируются на неё, а точки излома линий между такими станциями удаляются
  function alignGroupInLine() {
    if (!group || group.stations.size < 2) return;
    const sts = [...group.stations].map((id) => project.stations.find((s) => s.id === id)).filter(Boolean);
    if (sts.length < 2) return;
    let A = sts[0], B = sts[1], best = -1;
    for (let i = 0; i < sts.length; i++) {
      for (let j = i + 1; j < sts.length; j++) {
        const d = Math.hypot(sts[i].x - sts[j].x, sts[i].y - sts[j].y);
        if (d > best) { best = d; A = sts[i]; B = sts[j]; }
      }
    }
    if (best <= 0) return;
    pushHistory();
    const dx = B.x - A.x, dy = B.y - A.y, l2 = dx * dx + dy * dy;
    const ax = A.x, ay = A.y;
    for (const s of sts) {
      if (s === A || s === B) continue;
      const t = ((s.x - ax) * dx + (s.y - ay) * dy) / l2;
      const to = { x: Math.round((ax + dx * t) * 100) / 100, y: Math.round((ay + dy * t) * 100) / 100 };
      moveStation(s.id, { x: s.x, y: s.y }, to);
    }
    // линии: между вершинами выделенных станций убираем все вершины, не являющиеся станциями
    const anyStation = new Set(project.stations.map((s) => pkey(s)));
    const selPos = new Set(sts.map((s) => pkey(s)));
    for (const l of project.lines) {
      const idx = [];
      l.points.forEach((q, i) => { if (selPos.has(pkey(q))) idx.push(i); });
      for (let k = idx.length - 1; k >= 1; k--) {
        for (let m = idx[k] - 1; m > idx[k - 1]; m--) {
          if (!anyStation.has(pkey(l.points[m]))) removePoint(l, m);
        }
      }
    }
    relayoutLanes();
    changed();
    setStatus(tt("schemeAlignDone", { n: sts.length }));
  }

  // Точка на отрезке, кратная шагу сетки (для октилинейных отрезков — на сетке)
  function snapOnSegment(a, b, w) {
    const steps = Math.max(1, Math.round(Math.max(Math.abs(b.x - a.x), Math.abs(b.y - a.y)) / project.grid));
    const ab = { x: b.x - a.x, y: b.y - a.y };
    const l2 = ab.x * ab.x + ab.y * ab.y || 1;
    const tt0 = Math.max(0, Math.min(1, ((w.x - a.x) * ab.x + (w.y - a.y) * ab.y) / l2));
    const k = Math.round(tt0 * steps);
    return { k, steps, p: { x: Math.round(a.x + (ab.x * k) / steps), y: Math.round(a.y + (ab.y * k) / steps) } };
  }

  function splitSharedSegment(line, direction, point, centre = point) {
    for (const other of project.lines) {
      if (other === line || other.hidden) continue;
      // Work backwards: one route may traverse the same corridor twice.
      for (let i = other.points.length - 2; i >= 0; i--) {
        const hit = C().nearestOnPolyline([other.points[i], other.points[i + 1]], centre);
        if (!hit || hit.dist > 0.001 || hit.t <= 0 || hit.t >= 1) continue;
        if (Math.abs(hit.dir.x * direction.y - hit.dir.y * direction.x) > 0.00001) continue;
        insertPoint(other, i + 1, { ...point });
      }
    }
  }

  function insertVertex(lineId, w) {
    const line = project.lines.find((l) => l.id === lineId);
    if (!line) return;
    const near = C().nearestOnPolyline(line.points, w);
    if (!near) return;
    const a = line.points[near.seg], b = line.points[near.seg + 1];
    const s = snapOnSegment(a, b, w);
    if (s.k <= 0 || s.k >= s.steps) return;
    pushHistory();
    insertPoint(line, near.seg + 1, s.p);
    if (ui.joinVertices) splitSharedSegment(line, near.dir, s.p, C().nearestOnPolyline([a, b], s.p).point);
    sel = ui.joinVertices ? { kind: "node", x: s.p.x, y: s.p.y } : { kind: "line", id: line.id, vidx: near.seg + 1 };
    changed();
  }

  function addStationAt(w) {
    pushHistory();
    let p = { x: snap(w.x), y: snap(w.y) };
    const onLines = [];
    // ставим на ближайшую линию, если щёлкнули рядом с ней
    let best = null;
    for (const l of project.lines) {
      const near = C().nearestOnPolyline(l.points, w);
      if (near && near.dist <= project.grid * 0.5 && (!best || near.dist < best.near.dist)) best = { line: l, near };
    }
    if (best) {
      const a = best.line.points[best.near.seg], b = best.line.points[best.near.seg + 1];
      const s = snapOnSegment(a, b, w);
      p = s.p;
      if (s.k > 0 && s.k < s.steps) insertPoint(best.line, best.near.seg + 1, { x: p.x, y: p.y });
      for (const l of project.lines) {
        const n = C().nearestOnPolyline(l.points, p);
        if (n && n.dist < 1) {
          onLines.push(l.id);
          if (l !== best.line && !l.points.some((q) => q.x === p.x && q.y === p.y)) insertPoint(l, n.seg + 1, { x: p.x, y: p.y });
        }
      }
    }
    const nStations = project.stations.length + 1;
    const st = {
      id: "st-" + Date.now().toString(36), name: tt("schemeNewStation", { n: nStations }), sub: "",
      x: p.x, y: p.y, style: "auto", label: { pos: "auto", angle: 0 }, lineIds: onLines,
    };
    st.badge = { dx: 0, dy: 0, hide: false, offsets: [], hiddenLineIds: [] };
    project.stations.push(st);
    sel = { kind: "station", id: st.id };
    changed();
  }

  function finishLine() {
    if (!drawing) return;
    const pts = drawing.points;
    if (pts.length >= 2) {
      pushHistory();
      const n = project.lines.length + 1;
      const line = {
        id: "line-" + Date.now().toString(36), name: tt("schemeNewLine", { n }), number: String(n),
        color: drawing.color, width: null, dash: "solid", offset: 0, points: pts,
      };
      project.lines.push(line);
      if (ui.joinVertices) {
        for (let i = 1; i < pts.length; i++) {
          const segment = C().nearestOnPolyline([pts[i - 1], pts[i]], pts[i]);
          if (!segment) continue;
          splitSharedSegment(line, segment.dir, pts[i - 1]);
          splitSharedSegment(line, segment.dir, pts[i]);
        }
      }
      for (const st of project.stations) {
        if (pts.some((q) => q.x === st.x && q.y === st.y) && !st.lineIds.includes(line.id)) st.lineIds.push(line.id);
      }
      sel = { kind: "line", id: line.id };
    }
    drawing = null;
    hoverPt = null;
    setTool("select");
    changed();
  }

  function addTransfer(a, b) {
    pushHistory();
    const ta = project.transfers.find((x) => x.stationIds.includes(a));
    const tb = project.transfers.find((x) => x.stationIds.includes(b));
    if (ta && tb && ta === tb) return;
    if (ta && tb) {
      ta.stationIds = [...new Set([...ta.stationIds, ...tb.stationIds])];
      project.transfers = project.transfers.filter((x) => x !== tb);
    } else if (ta || tb) {
      const tr = ta || tb;
      tr.stationIds = [...new Set([...tr.stationIds, a, b])];
    } else {
      project.transfers.push({ id: "tr-" + Date.now().toString(36), stationIds: [a, b] });
    }
  }

  function deleteSelection() {
    if (group) {
      pushHistory();
      project.stations = project.stations.filter((s) => !group.stations.has(s.id));
      project.transfers.forEach((t) => { t.stationIds = t.stationIds.filter((id) => !group.stations.has(id)); });
      project.transfers = project.transfers.filter((t) => t.stationIds.length >= 2);
      project.shapes = project.shapes.filter((s) => !group.shapes.has(s.id));
      for (const l of project.lines) {
        for (let i = l.points.length - 1; i >= 0; i--) {
          if (group.nodes.has(pkey(l.points[i])) && l.points.length > 2) removePoint(l, i);
        }
      }
      clearSelection();
      changed();
      return;
    }
    if (!sel) return;
    if (sel.kind === "badge") { hideSelectedBadges(); return; }
    pushHistory();
    if (sel.kind === "station") {
      project.stations = project.stations.filter((s) => s.id !== sel.id);
      project.transfers.forEach((t) => { t.stationIds = t.stationIds.filter((id) => id !== sel.id); });
      project.transfers = project.transfers.filter((t) => t.stationIds.length >= 2);
    } else if (sel.kind === "shape") {
      project.shapes = project.shapes.filter((s) => s.id !== sel.id);
    } else if (sel.kind === "line" && sel.vidx != null) {
      // выбрана точка линии — удаляем точку, а не линию
      const l = project.lines.find((x) => x.id === sel.id);
      if (l && l.points.length > 2) removePoint(l, sel.vidx);
      sel = { kind: "line", id: sel.id };
      changed();
      return;
    } else if (sel.kind === "line") {
      project.lines = project.lines.filter((l) => l.id !== sel.id);
      project.stations.forEach((s) => {
        s.lineIds = s.lineIds.filter((id) => id !== sel.id);
        s.passLineIds = (s.passLineIds || []).filter((id) => id !== sel.id);
      });
    } else if (sel.kind === "transfer") {
      project.transfers = project.transfers.filter((t) => t.id !== sel.id);
    } else if (sel.kind === "node") {
      // угол убирается у всех линий, которые через него проходят
      for (const l of project.lines) {
        const i = l.points.findIndex((q) => q.x === sel.x && q.y === sel.y);
        if (i >= 0 && l.points.length > 2) removePoint(l, i);
      }
    } else if (sel.kind === "legend") {
      project.legend.show = false;
    }
    sel = null;
    changed();
  }

  // Слой/порядок фигуры и дублирование
  function moveShapeOrder(sh, toFront) {
    pushHistory();
    project.shapes = project.shapes.filter((x) => x !== sh);
    if (toFront) project.shapes.push(sh); else project.shapes.unshift(sh);
    changed();
  }
  function insertShapeCopies(shapes, offset) {
    pushHistory();
    const copies = shapes.map((sh) => C().normalizeShape({
      ...sh, id: "sh-" + uid(), x: sh.x + offset, y: sh.y + offset,
    }));
    project.shapes.push(...copies);
    clearSelection();
    if (copies.length === 1) sel = { kind: "shape", id: copies[0].id };
    else {
      group = { stations: new Set(), nodes: new Set(), shapes: new Set(copies.map((sh) => sh.id)) };
      sel = { kind: "group" };
    }
    changed();
  }

  function duplicateShape(sh) { insertShapeCopies([sh], 20); }

  function copySelectedShapes() {
    const shapes = project.shapes.filter((sh) => sel?.kind === "shape" ? sh.id === sel.id : group?.shapes.has(sh.id));
    if (!shapes.length) return false;
    shapeClip = { shapes: shapes.map((sh) => ({ ...sh })), offset: 0 };
    return true;
  }

  function pasteShapeClipboard() {
    if (!shapeClip) return false;
    shapeClip.offset += 20;
    insertShapeCopies(shapeClip.shapes, shapeClip.offset);
    return true;
  }

  function setTool(name) {
    if (tool === "line" && name !== "line") { drawing = null; }
    tool = name;
    transferFirst = null;
    hoverPt = null;
    nodeHover = null;
    // кисть рельефа ничего не выделяет — панель справа показывает слои
    if (name === "terrain") clearSelection();
    if (name === "terrain" || name === "icon") inspectorTab = "object";
    el.toolBtns.forEach((b) => b.classList.toggle("active", b.dataset.tool === name));
    el.svg.dataset.tool = name;
    el.toolHint.textContent = tt("schemeToolHint_" + name);
    renderOverlay();
    renderProps();
    if (name === "icon") openIconPalette(); else closeIconPalette();
  }

  function fitView() {
    const b = C().bounds(project);
    if (!b) return;
    for (const badges of lastDrawn?.badges.values() || []) {
      for (const { box } of badges) {
        b.minX = Math.min(b.minX, box.cx - box.hw);
        b.minY = Math.min(b.minY, box.cy - box.hh);
        b.maxX = Math.max(b.maxX, box.cx + box.hw);
        b.maxY = Math.max(b.maxY, box.cy + box.hh);
      }
    }
    const r = el.svg.getBoundingClientRect();
    if (!r.width || !r.height) return;
    const pad = 60;
    const w = Math.max(1, b.maxX - b.minX), h = Math.max(1, b.maxY - b.minY);
    const z = Math.max(0.03, Math.min(3, Math.min((r.width - pad * 2) / w, (r.height - pad * 2) / h)));
    project.view = { zoom: z, x: r.width / 2 - ((b.minX + b.maxX) / 2) * z, y: r.height / 2 - ((b.minY + b.maxY) / 2) * z };
    applyView();
    renderOverlay();
    scheduleSave();
  }

  function zoomBy(k) {
    const r = el.svg.getBoundingClientRect();
    const v = project.view;
    const cx = r.width / 2, cy = r.height / 2;
    const z = Math.max(0.03, Math.min(8, v.zoom * k));
    v.x = cx - ((cx - v.x) / v.zoom) * z;
    v.y = cy - ((cy - v.y) / v.zoom) * z;
    v.zoom = z;
    applyView();
    renderOverlay();
    scheduleSave();
  }

  // ------------------------------------------------------------
  // Связь с остальным приложением
  // ------------------------------------------------------------
  function openStation(mtrStationId) {
    if (typeof gotoStationSchedule === "function") gotoStationSchedule(mtrStationId);
  }
  function openRoute(routeId) {
    if (typeof openRouteModal === "function") openRouteModal(routeId);
  }

  // ------------------------------------------------------------
  // Панель свойств (только DOM-API, без innerHTML с данными)
  // ------------------------------------------------------------
  function h(tag, attrs, children) {
    const e = document.createElement(tag);
    if (attrs) for (const k of Object.keys(attrs)) {
      if (k === "text") e.textContent = attrs[k];
      else if (k === "class") e.className = attrs[k];
      else if (k.startsWith("on")) e.addEventListener(k.slice(2), attrs[k]);
      else if (attrs[k] != null && attrs[k] !== false) e.setAttribute(k, attrs[k] === true ? "" : attrs[k]);
    }
    (children || []).forEach((c) => c && e.appendChild(c));
    return e;
  }
  function field(labelKey, input) {
    const inline = input.matches('input[type="checkbox"]') ? " scheme-field-check" : "";
    return h("label", { class: "scheme-field" + inline }, [h("span", { text: tt(labelKey) }), input]);
  }
  function inspectorGroup(...fields) {
    return h("div", { class: "scheme-inspector-group" }, fields);
  }
  function inspectorPair(...fields) {
    return h("div", { class: "scheme-inspector-pair" }, fields);
  }
  function inspectorSection(key, ...groups) {
    return h("section", { class: "scheme-inspector-section", "data-section": key }, [
      h("h3", { text: tt(key) }),
      ...groups,
    ]);
  }
  function choiceField(key, value, options, apply, layout = "") {
    return h("fieldset", { class: "scheme-field scheme-choice-field" }, [
      h("legend", { text: tt(key) }),
      h("div", { class: "scheme-choice " + layout }, options.map(([option, label, face]) => {
        const radio = h("input", { type: "radio", name: key, value: option ?? "", checked: option === value });
        radio.addEventListener("change", () => {
          pushHistory();
          apply(option);
          render();
          scheduleSave();
        });
        return h("label", { title: label }, [
          radio,
          h("span", { "aria-hidden": "true", text: typeof face === "string" ? face : null },
            typeof face === "string" ? [] : [face]),
          h("span", { class: "scheme-choice-label", text: label }),
        ]);
      })),
    ]);
  }
  const compassPositions = [["nw", 5], ["n", 6], ["ne", 7], ["w", 4], ["auto", null], ["e", 0], ["sw", 3], ["s", 2], ["se", 1]];
  function labelPositionField(key, value, apply) {
    const options = compassPositions.map(([pos, direction]) => {
      const label = tt("schemeLabelPos_" + pos);
      return [pos, label, direction == null ? label : orderArrow(direction)];
    });
    return choiceField(key, value, options, apply, "scheme-choice-grid");
  }
  function angleChoices() {
    return C().LABEL_ANGLES.slice().sort((a, b) => a - b).map((angle) => {
      const label = (angle < 0 ? "−" + -angle : angle) + "°";
      return [angle, label, label];
    });
  }
  function formatToggle(key, face, value, apply, style) {
    const label = tt(key);
    return h("button", {
      type: "button", class: "secondary-btn scheme-format-toggle " + style, text: face,
      title: label, "aria-label": label, "aria-pressed": String(value),
      onclick: (event) => {
        pushHistory();
        value = !value;
        apply(value);
        event.currentTarget.setAttribute("aria-pressed", String(value));
        render();
        scheduleSave();
      },
    });
  }
  // Поле, правка которого кладёт ОДИН снимок в историю на серию нажатий
  function bindEdit(input, apply, evt) {
    let pushed = false;
    input.addEventListener("focus", () => { pushed = false; });
    input.addEventListener(evt || "input", () => {
      if (!pushed) { pushHistory(); pushed = true; }
      apply(input.type === "checkbox" ? input.checked : input.value);
      render();
      scheduleSave();
    });
    return input;
  }
  function textInput(value, apply) { return bindEdit(h("input", { type: "text", value: value || "" }), apply); }
  function sharedVertexField() {
    const input = h("input", { type: "checkbox", checked: ui.joinVertices });
    input.addEventListener("change", () => { ui.joinVertices = input.checked; scheduleSave(); });
    return field("schemeJoinVertices", input);
  }

  function stationNameInput(st) {
    const input = h("textarea", { rows: "2", maxlength: "160", class: "scheme-list-name", "aria-label": tt("schemeFieldName") });
    input.value = st.name;
    return bindEdit(input, (value) => { st.name = value; });
  }

  let installedFonts;
  function fontField(target) {
    let list = document.getElementById("schemeFontFamilies");
    if (!list) {
      list = h("datalist", { id: "schemeFontFamilies" });
      document.body.append(list);
    }
    const input = h("input", { type: "text", list: list.id, maxlength: "100", value: target.fontFamily || "", placeholder: project.style.fontFamily || "Segoe UI" });
    input.addEventListener("focus", async () => {
      if (!window.queryLocalFonts || list.children.length) return;
      try {
        installedFonts ||= window.queryLocalFonts();
        const families = [...new Set((await installedFonts).map((font) => font.family))].sort((a, b) => a.localeCompare(b));
        list.replaceChildren(...families.map((value) => h("option", { value })));
      } catch { installedFonts = null; } // A typed family still works if enumeration is unavailable.
    });
    return field("schemeFontFamily", bindEdit(input, (value) => { target.fontFamily = value.trim(); }, "change"));
  }

  function numInput(value, min, max, apply, placeholder, step) {
    return bindEdit(h("input", { type: "number", min, max, value: value == null ? "" : value, placeholder, step }), apply);
  }
  function colorInput(value, apply) { return bindEdit(h("input", { type: "color", value }), apply); }
  function selectInput(value, options, apply) {
    const s = h("select", null, options.map(([v, label]) => h("option", { value: v, text: label })));
    s.value = String(value);
    return bindEdit(s, apply, "change");
  }
  function checkInput(value, apply) { return bindEdit(h("input", { type: "checkbox", checked: !!value }), apply, "change"); }
  function button(labelKey, onclick, cls) {
    return h("button", { type: "button", class: cls || "secondary-btn", text: tt(labelKey), onclick });
  }

  // Цвет с возможностью сбросить на значение по умолчанию (value = "")
  function optColor(value, fallback, apply) {
    const inp = bindEdit(h("input", { type: "color", value: value || fallback }), apply);
    const reset = h("button", {
      type: "button", class: "icon-btn", text: "×", title: tt("schemeReset"), "aria-label": tt("schemeReset"),
      onclick: () => { pushHistory(); apply(""); render(); renderProps(); scheduleSave(); },
    });
    return h("span", { class: "scheme-optcolor" + (value ? "" : " is-default") }, [inp, reset]);
  }
  // Цвет фигуры: значение или «нет» (none)
  function noneColor(value, apply) {
    const inp = bindEdit(h("input", { type: "color", value: value && value !== "none" ? value : "#ffffff" }), apply);
    const none = h("button", {
      type: "button", class: "icon-btn" + (value === "none" ? " active" : ""), text: "∅", title: tt("schemeNone"), "aria-label": tt("schemeNone"),
      onclick: () => { pushHistory(); apply("none"); render(); renderProps(); scheduleSave(); },
    });
    return h("span", { class: "scheme-optcolor" + (value === "none" ? " is-default" : "") }, [inp, none]);
  }
  // Число или пусто (= по умолчанию)
  function optNum(value, min, max, step, apply, placeholder) {
    const inp = h("input", { type: "number", min, max, step, value: value == null ? "" : value, placeholder });
    return bindEdit(inp, (v) => apply(v === "" ? null : Math.max(min, Math.min(max, Number(v) || min))));
  }
  // Контрастные цвета обводки групп объединённых линий
  const RING_COLORS = ["#f59e0b", "#22d3ee", "#a3e635", "#f472b6", "#a78bfa", "#fb7185", "#2dd4bf", "#facc15", "#60a5fa", "#fb923c"];
  // Глаз (открыт / перечёркнут) — SVG через DOM-API
  function eyeIcon(off) {
    const NS = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(NS, "svg");
    [["width", "16"], ["height", "16"], ["viewBox", "0 0 24 24"], ["fill", "none"], ["stroke", "currentColor"],
      ["stroke-width", "2"], ["stroke-linecap", "round"], ["stroke-linejoin", "round"]].forEach(([a, v]) => svg.setAttribute(a, v));
    const add = (tag, attrs) => { const n = document.createElementNS(NS, tag); Object.keys(attrs).forEach((a) => n.setAttribute(a, attrs[a])); svg.appendChild(n); };
    add("path", { d: "M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7z" });
    add("circle", { cx: "12", cy: "12", r: "3" });
    if (off) add("path", { d: "M3 3l18 18" });
    return svg;
  }
  function slider(value, min, max, step, apply) {
    const out = h("span", { class: "scheme-offset-val", text: String(value) });
    const inp = h("input", { type: "range", min, max, step, value });
    inp.addEventListener("input", () => { out.textContent = inp.value; });
    bindEdit(inp, (v) => apply(Number(v)));
    return h("span", { class: "scheme-slider" }, [inp, out]);
  }

  function stationFields(st) {
    const order = trackOrderFields(st);
    return [
      inspectorSection("schemeSectionMarker",
        inspectorGroup(
          field("schemeFieldStationStyle", selectInput(st.style, C().STATION_STYLES.map((s) => [s, tt("schemeStStyle_" + s)]), (v) => { st.style = v; })),
          field("schemeFieldSize", slider(st.size, 0.3, 4, 0.1, (v) => { st.size = v; })),
          field("schemeFieldRotation", numInput(st.markerRotation || 0, -360, 360, (v) => { st.markerRotation = Math.max(-360, Math.min(360, Number(v) || 0)); })),
        ),
        inspectorGroup(
          inspectorPair(
            field("schemeFieldFill", optColor(st.fill, project.style.stationFill, (v) => { st.fill = v; })),
            field("schemeFieldStroke", optColor(st.stroke, project.style.stationStroke, (v) => { st.stroke = v; })),
          ),
          field("schemeFieldStrokeW", optNum(st.strokeW, 0, 20, 0.5, (v) => { st.strokeW = v; }, "auto")),
        ),
        inspectorGroup(field("schemeFieldTransferStyle", selectInput(st.transferStyle || "", [["", tt("schemeTrStyle_default")], ...C().TRANSFER_STYLES.map((x) => [x, tt("schemeTrStyle_" + x)])], (v) => { st.transferStyle = v; }))),
      ),
      inspectorSection("schemeSectionLabels",
        inspectorGroup(
          labelPositionField("schemeFieldLabelPos", st.label.pos, (v) => { st.label.pos = v; }),
          choiceField("schemeFieldLabelAngle", st.label.angle, angleChoices(), (v) => { st.label.angle = v; }, "scheme-choice-angles"),
          (st.label.dx || st.label.dy) && button("schemeLabelReset", () => {
            pushHistory();
            st.label.dx = 0;
            st.label.dy = 0;
            changed();
          }),
        ),
        inspectorGroup(
          fontField(st),
          inspectorPair(
            field("schemeFieldLabelSize", optNum(st.labelSize, 6, 48, 1, (v) => { st.labelSize = v; }, String(project.style.labelSize))),
            field("schemeFieldLabelColor", optColor(st.labelColor, project.style.labelColor, (v) => { st.labelColor = v; })),
          ),
        ),
      ),
      order && inspectorSection("schemeTrackOrder", inspectorGroup(order)),
      inspectorSection("schemePropRicons", ...riconStationFields(st)),
      ...stationBadgeSections(st),
    ];
  }

  // Подпись и блок номеров маршрутов двигаются мышью; здесь — сброс сдвига
  // и «показывать номера» (блок есть только у станций, где кончаются линии)
  // Значки маршрутов у названия: только по явному действию пользователя
  const riconDefaults = { shape: "circle", size: 1, pos: "e", angle: 0 };
  const riconShapeOpts = () => C().RICON_SHAPES.map((x) => [x, tt("schemeRiconShape_" + x)]);
  function setAllRicons(on) {
    pushHistory();
    for (const s of project.stations) {
      s.ricons.on = on;
      if (on) Object.assign(s.ricons, riconDefaults);
    }
    changed();
  }
  function riconStyleGroups(settings) {
    const options = compassPositions.filter(([pos]) => pos !== "auto").map(([pos]) => [
      pos, tt("schemeLabelPos_" + pos),
      h("span", { class: "scheme-ricon-sample" }, [h("i"), h("i"), h("i")]),
    ]);
    const position = choiceField("schemeFieldRiconPos", settings.pos, options, (v) => { settings.pos = v; },
      "scheme-choice-grid scheme-ricon-grid");
    position.querySelector(".scheme-ricon-grid").append(h("span", {
      class: "scheme-ricon-name", text: tt("schemeFieldName"), "aria-hidden": "true",
    }));
    const updatePreview = () => position.style.setProperty("--scheme-ricon-angle", settings.angle + "deg");
    updatePreview();
    const angle = choiceField("schemeFieldRiconAngle", settings.angle, angleChoices(), (v) => {
      settings.angle = v;
      updatePreview();
    }, "scheme-choice-angles");
    return [
      inspectorGroup(
        field("schemeFieldRiconShape", selectInput(settings.shape, riconShapeOpts(), (v) => { settings.shape = v; })),
        field("schemeFieldRiconSize", slider(settings.size, 0.5, 3, 0.1, (v) => { settings.size = v; })),
      ),
      inspectorGroup(position, angle),
    ];
  }
  function riconAllFields() {
    return [
      ...riconStyleGroups(riconDefaults),
      inspectorGroup(
        h("p", { class: "hint small", text: tt("schemeRiconAllHint") }),
        h("div", { class: "scheme-btn-row" }, [
          button("schemeRiconShowAll", () => setAllRicons(true)),
          button("schemeRiconHideAll", () => setAllRicons(false)),
        ]),
      ),
    ];
  }
  function riconStationFields(st) {
    const rc = st.ricons;
    if (!rc.on) return [inspectorGroup(button("schemeRiconShow", () => { pushHistory(); rc.on = true; changed(); }))];
    return [
      ...riconStyleGroups(rc),
      inspectorGroup(button("schemeRiconHide", () => { pushHistory(); rc.on = false; changed(); })),
    ];
  }

  function stationBadgeSections(st) {
    const isEnd = project.lines.some((l) => st.lineIds.includes(l.id) && l.points.length > 1
      && [l.points[0], l.points[l.points.length - 1]].some((q) => q.x === st.x && q.y === st.y));
    if (!isEnd) return [];
    return [inspectorSection("schemePropBadge",
      inspectorGroup(field("schemeFieldBadgeShow", checkInput(!st.badge.hide, (v) => { st.badge.hide = !v; }))),
      inspectorGroup(
        field("schemeFieldEndStyle", selectInput(st.endStyle || "", [["", tt("schemeEndStyle_default")], ...C().END_STYLES.map((x) => [x, tt("schemeEndStyle_" + x)])], (v) => { st.endStyle = v; })),
        field("schemeFieldEndSize", optNum(st.endSize, 0.5, 4, 0.1, (v) => { st.endSize = v; }, "auto")),
        (st.badge.dx || st.badge.dy || st.badge.offsets.length) && button("schemeBadgeReset", () => {
          pushHistory();
          setBadgeOffset(st.badge, null, { x: 0, y: 0 });
          st.badge.offsets = [];
          changed();
        }),
      ),
    )];
  }

  // ---- Палитра значков: всё сразу, рядом с кнопкой инструмента ----
  let iconPal = null, iconPalOff = null;
  function closeIconPalette() {
    if (iconPal) { iconPal.remove(); iconPal = null; }
    if (iconPalOff) { iconPalOff(); iconPalOff = null; }
  }
  function openIconPalette() {
    const MI = window.MapIcons;
    const btn = el.toolBtns.find((b) => b.dataset.tool === "icon");
    if (!MI || !btn || !el.canvasBox) return;
    closeIconPalette();
    const colOf = (id) => iconPick.fill || MI.colorOf(id);
    const col = () => (iconPick.img ? iconPick.fill || "#334155" : colOf(iconPick.icon));
    const pal = h("div", { class: "scheme-icon-pal" });
    const build = () => {
      pal.replaceChildren();
      const head = h("div", { class: "scheme-icon-pal-head" });
      MI.PLATES.forEach((p) => head.append(h("button", {
        type: "button", class: "secondary-btn" + (iconPick.plate === p ? " active" : ""), text: tt("schemePlate_" + p),
        onclick: () => { iconPick.plate = p; build(); renderProps(); },
      })));
      const colorInp = h("input", { type: "color", value: col(), title: tt("schemeFieldColor") });
      colorInp.addEventListener("input", () => { iconPick.fill = colorInp.value; });
      colorInp.addEventListener("change", () => { iconPick.fill = colorInp.value; build(); renderProps(); });
      head.append(colorInp, h("button", {
        type: "button", class: "secondary-btn", text: "∅", title: tt("schemeReset"),
        onclick: () => { iconPick.fill = ""; build(); renderProps(); },
      }));
      pal.append(head);
      const grid = h("div", { class: "scheme-icon-pal-grid" });
      MI.CATALOG.forEach((it) => {
        const cell = h("div", { class: "scheme-icon-pal-cell" }, [h("div", { class: "scheme-icon-pal-name", text: iconName(it) })]);
        const row = h("div", { class: "scheme-icon-pal-row" });
        for (let v = 0; v < MI.VARIANTS; v++) {
          const on = !iconPick.img && iconPick.icon === it.id && iconPick.variant === v;
          row.append(h("button", {
            type: "button", class: "scheme-icon-btn" + (on ? " active" : ""), title: iconName(it) + " " + (v + 1),
            onclick: () => { Object.assign(iconPick, { icon: it.id, variant: v, img: "" }); renderProps(); closeIconPalette(); },
          }, [iconThumb(it.id, v, colOf(it.id), iconPick.plate, 36)]));
        }
        cell.append(row);
        grid.append(cell);
      });
      pal.append(grid);
      // свои картинки
      const file = h("input", { type: "file", accept: "image/png,image/jpeg,image/gif,image/webp,image/svg+xml,.svg", style: "display:none" });
      file.addEventListener("change", () => {
        const f = file.files && file.files[0];
        file.value = "";
        if (f) importIconFile(f, (img) => { Object.assign(iconPick, { img, icon: "img" }); renderProps(); closeIconPalette(); });
      });
      const lib = h("div", { class: "scheme-icon-pal-row" });
      ui.customIcons.forEach((it) => lib.append(h("button", {
        type: "button", class: "scheme-icon-btn" + (iconPick.img === it.img ? " active" : ""), title: it.name,
        onclick: () => { Object.assign(iconPick, { img: it.img, icon: "img" }); renderProps(); closeIconPalette(); },
      }, [imgThumb(it.img, 36)])));
      pal.append(h("div", { class: "scheme-icon-pal-foot" }, [
        h("button", { type: "button", class: "secondary-btn", text: tt("schemeIconImport"), onclick: () => file.click() }), file, lib,
      ]));
    };
    build();
    // справа от кнопки; fixed + подгонка под высоту окна, чтобы палитра всегда была видна целиком
    const bb = btn.getBoundingClientRect();
    pal.style.left = Math.max(4, bb.right + 6) + "px";
    pal.style.visibility = "hidden";
    document.body.appendChild(pal);
    const top = Math.max(8, Math.min(bb.top - 4, window.innerHeight - pal.offsetHeight - 8));
    pal.style.top = top + "px";
    pal.style.maxHeight = (window.innerHeight - 16) + "px";
    pal.style.visibility = "";
    iconPal = pal;
    const away = (e) => { if (!pal.contains(e.target) && !btn.contains(e.target)) closeIconPalette(); };
    const esc = (e) => { if (e.key === "Escape") closeIconPalette(); };
    setTimeout(() => { document.addEventListener("mousedown", away, true); document.addEventListener("keydown", esc, true); }, 0);
    iconPalOff = () => { document.removeEventListener("mousedown", away, true); document.removeEventListener("keydown", esc, true); };
  }

  // ---- Значки: выбор рисунка, плашки, импорт своих картинок ----
  function iconName(it) { return it[typeof currentLang === "function" ? currentLang() : "en"] || it.en; }
  function iconThumb(id, variant, color, plate, px) {
    const NS = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(NS, "svg");
    svg.setAttribute("width", px); svg.setAttribute("height", px); svg.setAttribute("viewBox", `0 0 ${px} ${px}`);
    window.MapIcons.draw(svg, id, variant, px / 2, px / 2, px - 2, { color, plate, plateColor: color, bg: "#ffffff" });
    return svg;
  }
  function imgThumb(src, px) {
    return h("img", { src, width: px, height: px, class: "scheme-icon-img", alt: "" });
  }
  // target — значок на схеме (применить сразу) или iconPick (для следующего)
  function iconFields(target, isPick) {
    const MI = window.MapIcons;
    // цвет категории по умолчанию в iconPick хранится пустым — следующий значок получит цвет своей категории
    const sync = () => { if (!isPick) Object.assign(iconPick, { icon: target.icon, variant: target.variant, plate: target.plate, plateColor: target.plateColor, img: target.img, fill: !target.img && target.fill === MI.colorOf(target.icon) ? "" : target.fill }); };
    const commit = (fn) => {
      pushHistory();
      fn();
      sync();
      if (isPick) renderProps(); else changed();
      scheduleSave();
    };
    const rows = [];
    if (!MI) return rows;
    const isImg = !!target.img;
    rows.push(field("schemeFieldIconCategory", selectInput(isImg ? "" : target.icon, [...(isImg ? [["", tt("schemeIconCustom")]] : []), ...MI.CATALOG.map((it) => [it.id, iconName(it)])], (v) => {
      if (!v) return;
      // цвет по умолчанию переезжает вместе с категорией; выбранный вручную остаётся
      const wasDefault = !target.fill || target.img || target.fill === MI.colorOf(target.icon);
      target.icon = v; target.img = "";
      if (wasDefault) target.fill = isPick ? "" : MI.colorOf(v);
      sync();
      renderProps();
    })));
    const col = target.fill && target.fill !== "none" ? target.fill : (isImg ? "#334155" : MI.colorOf(target.icon));
    if (!isImg) {
      const vr = h("div", { class: "scheme-icon-variants" });
      for (let v = 0; v < MI.VARIANTS; v++) {
        vr.append(h("button", {
          type: "button", class: "scheme-icon-btn" + (target.variant === v ? " active" : ""), title: tt("schemeFieldIconVariant") + " " + (v + 1),
          onclick: () => commit(() => { target.variant = v; }),
        }, [iconThumb(target.icon, v, col, "none", 34)]));
      }
      rows.push(field("schemeFieldIconVariant", vr));
    }
    rows.push(field("schemeFieldPlate", selectInput(target.plate, MI.PLATES.map((p) => [p, tt("schemePlate_" + p)]), (v) => { target.plate = v; sync(); renderProps(); })));
    if (!isImg || target.plate !== "none") rows.push(field("schemeFieldColor", colorInput(col, (v) => { target.fill = v; sync(); })));
    if (target.plate !== "none") rows.push(field("schemeFieldPlateColor", optColor(target.plateColor, col, (v) => { target.plateColor = v; sync(); })));
    if (!isPick) {
      rows.push(field("schemeFieldIconSize", numInput(Math.round(Math.min(target.w, target.h)), 8, 800, (v) => {
        const size = Math.max(8, Math.min(800, Number(v) || 48)), cx = target.x + target.w / 2, cy = target.y + target.h / 2;
        target.w = target.h = size; target.x = cx - size / 2; target.y = cy - size / 2;
      })));
    }
    // импорт своих картинок
    const file = h("input", { type: "file", accept: "image/png,image/jpeg,image/gif,image/webp,image/svg+xml,.svg", style: "display:none" });
    file.addEventListener("change", () => {
      const f = file.files && file.files[0];
      file.value = "";
      if (f) importIconFile(f, (img) => commit(() => { target.img = img; target.icon = "img"; }));
    });
    rows.push(h("div", { class: "scheme-btn-row" }, [h("button", { type: "button", class: "secondary-btn", text: tt("schemeIconImport"), onclick: () => file.click() }), file]));
    if (ui.customIcons.length) {
      const lib = h("div", { class: "scheme-icon-lib" });
      ui.customIcons.forEach((it) => {
        lib.append(h("span", { class: "scheme-icon-libitem" }, [
          h("button", { type: "button", class: "scheme-icon-btn" + (target.img === it.img ? " active" : ""), title: it.name, onclick: () => commit(() => { target.img = it.img; target.icon = "img"; }) }, [imgThumb(it.img, 34)]),
          h("button", { type: "button", class: "icon-btn scheme-icon-del", text: "×", title: tt("schemeIconDelete"), onclick: () => { ui.customIcons = ui.customIcons.filter((x) => x !== it); renderProps(); scheduleSave(); } }),
        ]));
      });
      rows.push(h("div", { class: "scheme-props-title", text: tt("schemeIconLibrary") }), lib);
    }
    return rows;
  }

  // Файл (PNG/JPG/GIF/WebP/SVG) → data-URL: растр уменьшается до ICON_PX по большей стороне,
  // SVG кладётся как есть (в <image> скрипты не выполняются); результат ≤ лимита schemeCore
  function importIconFile(file, done) {
    const isSvg = file.type === "image/svg+xml" || /\.svg$/i.test(file.name);
    if (!isSvg && !/^image\/(png|jpeg|gif|webp)$/.test(file.type)) { setStatus(tt("schemeIconBadType")); return; }
    if (file.size > 8 * 1024 * 1024) { setStatus(tt("schemeIconTooBig")); return; }
    const name = file.name.replace(/\.[^.]+$/, "").slice(0, 40) || "icon";
    const finish = (img) => {
      if (!img || img.length > 600000) { setStatus(tt("schemeIconTooBig")); return; }
      if (!ui.customIcons.some((x) => x.img === img)) ui.customIcons = [{ id: uid(), name, img }, ...ui.customIcons].slice(0, ICON_LIB_MAX);
      setStatus(tt("schemeIconImported", { name }));
      done(img);
    };
    const reader = new FileReader();
    if (isSvg) {
      reader.onload = () => {
        const text = String(reader.result || "");
        if (!/<svg[\s>]/i.test(text)) { setStatus(tt("schemeIconBadType")); return; }
        finish("data:image/svg+xml;base64," + btoa(unescape(encodeURIComponent(text))));
      };
      reader.readAsText(file);
    } else {
      reader.onload = () => {
        const im = new Image();
        im.onload = () => {
          const k = Math.min(1, ICON_PX / Math.max(im.naturalWidth, im.naturalHeight));
          const cv = document.createElement("canvas");
          cv.width = Math.max(1, Math.round(im.naturalWidth * k)); cv.height = Math.max(1, Math.round(im.naturalHeight * k));
          cv.getContext("2d").drawImage(im, 0, 0, cv.width, cv.height);
          finish(cv.toDataURL("image/png"));
        };
        im.onerror = () => setStatus(tt("schemeIconBadType"));
        im.src = String(reader.result);
      };
      reader.readAsDataURL(file);
    }
  }

  function textShapeFields(sh) {
    const text = bindEdit(h("textarea", { rows: 3 }), (v) => { sh.text = v; });
    text.value = sh.text;
    const alignment = [["start", 3], ["middle", 7], ["end", 11]].map(([key, x]) => {
      const svg = C().el("svg", { width: 16, height: 16, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", "stroke-width": 2, "stroke-linecap": "round" });
      C().el("path", { d: `M3 5h18 M${x} 10h10 M3 15h18 M${x} 20h10` }, svg);
      return [key, tt("schemeAlign_" + key), svg];
    });
    return [
      inspectorGroup(
        field("schemeFieldText", text),
        h("div", { class: "scheme-text-toolbar" }, [
          formatToggle("schemeFieldBold", "B", sh.bold, (v) => { sh.bold = v; }, "is-bold"),
          formatToggle("schemeFieldItalic", "I", sh.italic, (v) => { sh.italic = v; }, "is-italic"),
          choiceField("schemeFieldAlign", sh.align, alignment, (v) => { sh.align = v; }),
        ]),
      ),
      inspectorSection("schemeSectionTypography",
        inspectorGroup(
          fontField(sh),
          inspectorPair(
            field("schemeFieldFont", selectInput(sh.font || "", Object.keys(C().TEXT_FONTS).map((k) => [k, tt("schemeFont_" + (k || "default"))]), (v) => { sh.font = v; })),
            field("schemeFieldFontSize", numInput(sh.fontSize, 6, 200, (v) => { sh.fontSize = Math.max(6, Math.min(200, Number(v) || 16)); })),
          ),
        ),
        inspectorGroup(inspectorPair(
          field("schemeFieldLineH", numInput(sh.lineH, 0.8, 4, (v) => { sh.lineH = Math.max(0.8, Math.min(4, Number(v) || 1.2)); }, "1.2", 0.1)),
          field("schemeFieldLetterSp", numInput(sh.letterSp, -5, 60, (v) => { sh.letterSp = Math.max(-5, Math.min(60, Number(v) || 0)); }, null, 0.1)),
        )),
      ),
    ];
  }

  function shapeFields(sh) {
    const isText = sh.type === "text";
    const isLine = sh.type === "line";
    const rows = isText ? textShapeFields(sh) : [];
    if (sh.type === "icon") {
      rows.push(inspectorSection("schemePropShape_icon", inspectorGroup(...iconFields(sh, false))));
    } else {
      const color = isLine ? null : field(isText ? "schemeFieldColor" : "schemeFieldFill", noneColor(sh.fill, (v) => { sh.fill = v; }));
      const outline = field(isText ? "schemeFieldOutline" : isLine ? "schemeFieldColor" : "schemeFieldStroke", noneColor(sh.stroke, (v) => { sh.stroke = v; }));
      rows.push(inspectorSection("schemePropLook",
        inspectorGroup(
          color ? inspectorPair(color, outline) : outline,
          field(isText ? "schemeFieldOutlineW" : "schemeFieldStrokeW", numInput(sh.strokeW, 0, 60, (v) => { sh.strokeW = Math.max(0, Math.min(60, Number(v) || 0)); })),
        ),
        inspectorGroup(
          !isText && field("schemeFieldDash", selectInput(sh.dash, C().SHAPE_DASHES.map((d) => [d, tt("schemeDash_" + d)]), (v) => { sh.dash = v; })),
          sh.type === "rect" && field("schemeFieldRadius", numInput(sh.rx, 0, 500, (v) => { sh.rx = Math.max(0, Number(v) || 0); })),
          field("schemeFieldOpacity", slider(sh.opacity, 0.1, 1, 0.05, (v) => { sh.opacity = v; })),
        ),
      ));
    }
    rows.push(inspectorSection("schemeSectionPlacement",
      inspectorGroup(
        sh.type === "icon" && field("schemeFieldOpacity", slider(sh.opacity, 0.1, 1, 0.05, (v) => { sh.opacity = v; })),
        !isLine && field("schemeFieldRotation", numInput(sh.rot, -180, 180, (v) => { sh.rot = Math.max(-180, Math.min(180, Number(v) || 0)); })),
        choiceField("schemeFieldLayer", sh.layer, ["back", "front"].map((position) => {
          const label = tt("schemeLayer_" + position);
          return [position, label, label];
        }), (v) => { sh.layer = v; }),
      ),
    ));
    return rows;
  }

  function styleButtons() {
    const row = h("div", { class: "scheme-btn-row" }, [button("schemeCopyStyle", copyStyle)]);
    if (styleClip) row.append(button("schemePasteStyle", pasteStyle));
    return row;
  }

  // Списки для быстрого переименования линий и станций
  function renameLists(routesOnly = false) {
    const wrap = h("div", { class: "scheme-lists" });
    const lines = project.lines.filter((l) => l.points.length >= 2);
    if (routesOnly && lines.length) {
      wrap.append(h("div", { class: "scheme-props-title", text: tt("schemeListLines") }));
      // показ линий по типам (например, скрыть автобусы, не удаляя их)
      const typeCount = new Map();
      lines.forEach((l) => { if (l.mtrType) typeCount.set(l.mtrType, (typeCount.get(l.mtrType) || 0) + 1); });
      if (typeCount.size > 1) {
        wrap.append(h("div", { class: "scheme-type-chips" }, [...typeCount.keys()].sort().map((type) => {
          const of = lines.filter((l) => l.mtrType === type);
          const shown = of.some((l) => !l.hidden);
          return h("button", {
            type: "button", class: "scheme-chip" + (shown ? " on" : ""), title: tt("schemeToggleType"),
            text: typeLabel(type) + " " + of.length,
            onclick: () => { pushHistory(); of.forEach((l) => { l.hidden = shown; }); relayoutLanes(); changed(); },
          });
        })));
      }
      // у каждой объединённой группы своя обводка — чтобы группы различались
      const groupIds = [...new Set(lines.filter((l) => l.group).map((l) => l.group))].sort();
      const groupColor = (g) => RING_COLORS[groupIds.indexOf(g) % RING_COLORS.length];
      const merge = button("schemeMergeBtn", mergeLines);
      const unmerge = button("schemeUnmergeBtn", () => { const ids = new Set(mergePick); mergePick.clear(); unmergeLines(ids); });
      const counter = h("span", { class: "hint small", role: "status" });
      const update = () => {
        const picked = lines.filter((l) => mergePick.has(l.id));
        merge.disabled = picked.length < 2;
        unmerge.disabled = !picked.some((l) => l.group);
        counter.textContent = tt("schemePickedCount", { n: picked.length });
      };
      update();
      wrap.append(h("div", { class: "scheme-btn-row" }, [merge, unmerge]), counter);
      const search = h("input", { type: "search", placeholder: tt("schemeFindRoute"), "aria-label": tt("schemeFindRoute") });
      search.value = routeInspectorQuery;
      wrap.append(search);
      const rows = [];
      const filterRows = () => {
        const term = routeInspectorQuery.trim().toLocaleLowerCase();
        rows.forEach(([row, l]) => { row.hidden = !(l.number + " " + l.name).toLocaleLowerCase().includes(term); });
      };
      search.addEventListener("input", () => { routeInspectorQuery = search.value; filterRows(); });
      lines.forEach((l) => {
        const pick = h("input", { type: "checkbox", class: "scheme-list-pick", title: tt("schemeMergePick") });
        pick.checked = mergePick.has(l.id);
        pick.addEventListener("change", () => { if (pick.checked) mergePick.add(l.id); else mergePick.delete(l.id); update(); });
        const eye = h("button", {
          type: "button", class: "icon-btn scheme-eye" + (l.hidden ? " off" : ""), title: tt("schemeToggleLine"), "aria-pressed": String(!l.hidden), "aria-label": tt("schemeToggleLine") + " · " + (l.number || l.name),
          onclick: () => { pushHistory(); l.hidden = !l.hidden; relayoutLanes(); changed(); },
        }, [eyeIcon(!!l.hidden)]);
        const colorInp = bindEdit(h("input", { type: "color", value: l.color, class: "scheme-list-color" }), (v) => { l.color = v; shareGroupProps(l); });
        if (l.group) colorInp.style.outline = "2px solid " + groupColor(l.group);
        const row = h("div", { class: "scheme-managed-route" }, [
          h("label", { class: "scheme-pick-route" }, [pick, h("strong", { text: [l.number, l.name].filter(Boolean).join(" · ") || l.id })]),
          h("div", { class: "scheme-route-actions" }, [
            eye, h("span", { text: tt(l.hidden ? "schemeHidden" : "schemeShown") }), colorInp,
            button("schemeSelectLine", () => { clearSelection(); sel = { kind: "line", id: l.id }; renderOverlay(); renderProps(); }),
          ]),
        ]);
        if (l.group) row.append(h("small", { text: tt("schemeMergedInfo", { n: lines.filter((member) => member.group === l.group).length }) }));
        wrap.append(row);
        rows.push([row, l]);
      });
      filterRows();
    }
    if (routesOnly) return wrap;
    const search = h("input", { type: "search", placeholder: tt("schemeSearchStations"), "aria-label": tt("schemeSearchStations") });
    const box = h("div", { class: "scheme-station-list" });
    const fill = () => {
      const q = search.value.trim().toLowerCase();
      const hits = project.stations.filter((s) => !q || (s.name + " " + s.sub).toLowerCase().includes(q)).slice(0, 40);
      box.replaceChildren(...hits.map((s) => h("div", { class: "scheme-list-row" }, [
        stationNameInput(s),
        h("button", { type: "button", class: "icon-btn", text: "◎", title: tt("schemeFindStation"), onclick: () => focusStation(s.id) }),
      ])));
    };
    search.addEventListener("input", fill);
    fill();
    wrap.append(search, box);
    return wrap;
  }

  function focusStation(id) {
    const st = project.stations.find((s) => s.id === id);
    if (!st) return;
    const r = el.svg.getBoundingClientRect();
    const v = project.view;
    v.zoom = Math.max(v.zoom, 1);
    v.x = r.width / 2 - st.x * v.zoom;
    v.y = r.height / 2 - st.y * v.zoom;
    clearSelection();
    sel = { kind: "station", id };
    applyView();
    renderOverlay();
    renderProps();
    scheduleSave();
  }

  function orderArrow(direction, name) {
    const svg = C().el("svg", {
      class: "scheme-order-arrow", width: 16, height: 16, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor",
      "stroke-width": 2, "stroke-linecap": "round", "stroke-linejoin": "round",
      role: name ? "img" : null, "aria-label": name, "aria-hidden": name ? null : "true",
    });
    C().el("path", { d: "M5 12h14M13 6l6 6-6 6", transform: `rotate(${direction * 45} 12 12)` }, svg);
    return svg;
  }

  function reorderButtons(index, count, update) {
    return h("span", { class: "scheme-btn-row" }, [-1, 1].map((step) => {
      const label = tt(step < 0 ? "schemeMoveUp" : "schemeMoveDown");
      return h("button", {
        type: "button", class: "icon-btn",
        title: label, "aria-label": label, disabled: index + step < 0 || index + step >= count,
        onclick: () => { pushHistory(); update(step); changed(); },
      }, [orderArrow(step < 0 ? 6 : 2)]);
    }));
  }

  function reordered(keys, index, step) {
    [keys[index], keys[index + step]] = [keys[index + step], keys[index]];
    return keys;
  }

  function lineOrderActions(line) {
    const stack = C().linesByPaintOrder(project);
    const visible = stack.filter((l) => !l.hidden);
    const index = visible.indexOf(line);
    return [1, -1].map((step) => {
      const neighbor = index < 0 ? null : visible[index + step];
      return {
        label: tt(step > 0 ? "schemeMoveUp" : "schemeMoveDown"),
        disabled: !neighbor,
        run: () => {
          if (!neighbor) return;
          pushHistory();
          const from = stack.indexOf(line), to = stack.indexOf(neighbor);
          [stack[from], stack[to]] = [stack[to], stack[from]];
          // A new line (no zOrder) still starts above the existing stack.
          stack.forEach((l, i) => { l.zOrder = i - stack.length; });
          changed();
        },
      };
    });
  }

  function schemeLineLabel(line, directions = []) {
    const swatch = h("i", { class: "scheme-order-swatch", "aria-hidden": "true" });
    swatch.style.backgroundColor = line.color;
    return h("span", { class: "scheme-order-label" }, [
      swatch, h("span", { text: [line.number, line.name].filter(Boolean).join(" · ") || line.id }), ...directions,
    ]);
  }

  function trackOrderFields(st) {
    const arms = C().stationApproaches(project, st).filter(([dir, rows]) => dir % 2 !== 0 || rows.length > 1);
    if (!arms.length && !st.trackOrder.length) return null;
    const arrows = ["→", "↘", "↓", "↙", "←", "↖", "↑", "↗"];
    return h("section", { class: "scheme-order" }, [
      h("p", { class: "hint small", text: tt("schemeTrackOrderHint") }),
      ...arms.map(([dir, rows]) => h("fieldset", null, [
        h("legend", null, [orderArrow(dir, arrows[dir])]),
        ...rows.map(({ key, line, segments }, index) => {
          const diagonal = [...new Set(segments.map((arm) => arm.direction))].filter((d) => d !== dir);
          return h("div", { class: "scheme-order-row" }, [
            schemeLineLabel(line, diagonal.map((d) => orderArrow(d, arrows[d]))),
            rows.length > 1 && reorderButtons(index, rows.length, (step) => {
              C().setStationApproachOrder(st, dir, reordered(rows.map((row) => row.key), index, step), key, project);
              anchorStation(st, true);
            }),
          ]);
        }),
      ])),
      st.trackOrder.length && button("schemeOrderAutomatic", () => {
        pushHistory();
        st.trackOrder = [];
        changed();
      }),
    ]);
  }

  function legendSections() {
    const legend = project.legend;
    const rows = C().legendRows(project);
    const appearance = inspectorSection("schemePropLegend",
      inspectorGroup(
        field("schemeFieldShowLegend", checkInput(legend.show, (v) => { legend.show = v; })),
        field("schemeFieldLegendTitle", textInput(legend.title, (v) => { legend.title = v; })),
      ),
      inspectorGroup(
        inspectorPair(
          field("schemeFieldLabelColor", colorInput(legend.textColor, (v) => { legend.textColor = v; })),
          field("schemeFieldBg", colorInput(legend.bg, (v) => { legend.bg = v; })),
        ),
        field("schemeFieldLabelSize", numInput(legend.size, 6, 48, (v) => {
          legend.size = v === "" ? null : Math.max(6, Math.min(48, Number(v) || 12));
        }, String(project.style.labelSize))),
      ),
    );
    if (!rows.length) return [appearance];
    return [appearance, inspectorSection("schemeSectionLegendRows",
      ...rows.map(({ line, key, name, hidden }, index) => {
        const update = (newName, newHidden) => {
          legend.rows = legend.rows.filter(([id]) => id !== key);
          if (newName || newHidden) legend.rows.push([key, newName, newHidden]);
        };
        return inspectorGroup(
          h("div", { class: "scheme-order-row" }, [
            schemeLineLabel(line),
            reorderButtons(index, rows.length, (step) => {
              legend.order = reordered(rows.map((row) => row.key), index, step);
            }),
          ]),
          field("schemeLegendRowName", textInput(name, (v) => { name = v; update(name, hidden); })),
          field("schemeLegendRowVisible", checkInput(!hidden, (v) => { hidden = !v; update(name, hidden); })),
        );
      }),
      (legend.order.length || legend.rows.length) && inspectorGroup(button("schemeLegendResetRows", () => {
        pushHistory();
        legend.order = [];
        legend.rows = [];
        changed();
      })),
    )];
  }

  let inspectorTab = "map", inspectorSelection = null, routeInspectorQuery = "";
  const inspectorScroll = new Map();
  const inspectorTabs = [["object", "schemeInspectorObject"], ["map", "schemePropScheme"], ["routes", "tabRoutes"]];

  function renderProps() {
    const panel = el.props;
    if (!panel) return;
    const previous = panel.querySelector(".scheme-inspector-body");
    const focusedTab = panel.firstElementChild?.contains(document.activeElement) ? document.activeElement.dataset.tab : null;
    if (previous) inspectorScroll.set(previous.dataset.tab, previous.scrollTop);
    if (sel !== inspectorSelection) {
      if (sel) {
        inspectorTab = "object";
        inspectorScroll.delete("object");
      }
      inspectorSelection = sel;
    }
    const switcher = h("div", { class: "scheme-inspector-switch", role: "group", "aria-label": tt("schemeProperties") });
    for (const [tab, key] of inspectorTabs) {
      const control = button(key, () => {
        if (inspectorTab === tab) return;
        inspectorTab = tab;
        renderProps();
      });
      control.dataset.tab = tab;
      control.setAttribute("aria-controls", "schemeInspectorBody");
      control.setAttribute("aria-pressed", String(inspectorTab === tab));
      switcher.append(control);
    }
    const box = h("div", { id: "schemeInspectorBody", class: "scheme-inspector-body", "data-tab": inspectorTab });
    const footer = h("div", { class: "scheme-inspector-footer" });
    if (inspectorTab === "object") renderObjectProps(box, footer);
    else if (inspectorTab === "map") renderMapProps(box);
    else if (project.lines.some((line) => line.points.length >= 2)) box.append(renameLists(true));
    else box.append(h("p", { class: "scheme-inspector-empty", text: tt("schemeInspectorNoRoutes") }));
    panel.replaceChildren(switcher, box);
    if (footer.childElementCount) panel.append(footer);
    box.scrollTop = inspectorScroll.get(inspectorTab) || 0;
    if (focusedTab) switcher.querySelector(`[data-tab="${focusedTab}"]`)?.focus({ preventScroll: true });
  }

  function renderObjectProps(box, footer) {
    const title = (key) => h("div", { class: "scheme-props-title", text: tt(key) });
    if (group) {
      const n = group.stations.size, m = group.shapes.size, k = group.nodes.size;
      box.append(title("schemePropGroup"), h("p", { class: "hint small", text: tt("schemeGroupInfo", { s: n, f: m, n: k }) }));
      if (n) {
        // общие правки применяются ко всем станциям группы
        const firstId = [...group.stations][0];
        const first = project.stations.find((s) => s.id === firstId);
        const proxy = Object.assign({}, first, { label: Object.assign({}, first && first.label) });
        const applyAll = (fn) => (v) => { project.stations.forEach((s) => { if (group.stations.has(s.id)) fn(s, v); }); };
        const commonPosition = project.stations.filter((s) => group.stations.has(s.id)).every((s) => s.label.pos === proxy.label.pos);
        box.append(
          inspectorSection("schemeSectionMarker",
            inspectorGroup(
              field("schemeFieldStationStyle", selectInput(proxy.style, C().STATION_STYLES.map((s) => [s, tt("schemeStStyle_" + s)]), applyAll((s, v) => { s.style = v; }))),
              field("schemeFieldSize", slider(proxy.size, 0.3, 4, 0.1, applyAll((s, v) => { s.size = v; }))),
            ),
            inspectorGroup(inspectorPair(
              field("schemeFieldFill", optColor(proxy.fill, project.style.stationFill, applyAll((s, v) => { s.fill = v; }))),
              field("schemeFieldStroke", optColor(proxy.stroke, project.style.stationStroke, applyAll((s, v) => { s.stroke = v; }))),
            )),
            inspectorGroup(field("schemeFieldTransferStyle", selectInput(proxy.transferStyle || "", [["", tt("schemeTrStyle_default")], ...C().TRANSFER_STYLES.map((x) => [x, tt("schemeTrStyle_" + x)])], applyAll((s, v) => { s.transferStyle = v; })))),
          ),
          inspectorSection("schemeSectionLabels", inspectorGroup(labelPositionField("schemeFieldLabelPos",
            commonPosition ? proxy.label.pos : null, applyAll((s, v) => { s.label.pos = v; })))),
        );
      }
      if (n >= 2) box.append(button("schemeAlignLine", alignGroupInLine), h("p", { class: "hint small", text: tt("schemeAlignHint") }));
      box.append(h("p", { class: "hint small", text: tt("schemeGroupHint") }), styleButtons(), button("schemeDeleteGroup", deleteSelection, "secondary-btn danger"));
      return;
    }
    if (sel && sel.kind === "station") {
      const st = project.stations.find((s) => s.id === sel.id);
      if (!st) { sel = null; return; }
      box.append(
        title("schemePropStation"),
        inspectorGroup(
          field("schemeFieldName", stationNameInput(st)),
          field("schemeFieldSub", textInput(st.sub, (v) => { st.sub = v; })),
        ),
        ...stationFields(st),
        styleButtons(),
      );
      if (st.passLineIds && st.passLineIds.length) {
        box.append(h("p", { class: "hint small", text: tt("schemePassInfo", { n: st.passLineIds.length }) }));
      }
      if (st.mtrStationId) footer.append(button("schemeOpenSchedule", () => openStation(st.mtrStationId)));
      box.append(button("schemeDelete", deleteSelection, "secondary-btn danger"));
      return;
    }
    if (sel && sel.kind === "badge") {
      const targets = badgeTargets();
      if (!targets.length) { sel = null; return; }
      box.append(title("schemePropBadge"));
      for (const line of new Set(targets.map((target) => target.line))) {
        // правка номера — line.number (+ объединённые): меняются все бейджи линии на карте и в легенде
        const chip = h("span", { class: "scheme-badge-chip", text: line.number || "" });
        const col = /^#[0-9a-fA-F]{6}$/.test(line.color) ? line.color : "#888888";
        const lum = (0.299 * parseInt(col.slice(1, 3), 16) + 0.587 * parseInt(col.slice(3, 5), 16) + 0.114 * parseInt(col.slice(5, 7), 16)) / 255;
        Object.assign(chip.style, { background: col, color: lum > 0.6 ? "#111827" : "#ffffff", padding: "2px 8px", borderRadius: "5px", fontWeight: "700", minWidth: "28px", textAlign: "center", flex: "none" });
        // набор линий — на фокусе (начало серии правок); пустое значение в линии не пишем,
        // поле при уходе возвращается к последнему номеру: бейдж не исчезает из-под выделения
        const inp = h("input", { type: "text", value: line.number || "" });
        let set = null, pushed = false;
        inp.addEventListener("focus", () => { set = badgeSyncSet(line); pushed = false; });
        inp.addEventListener("input", () => {
          const v = inp.value.trim();
          if (!v) return;
          if (!set) set = badgeSyncSet(line);
          if (!pushed) { pushHistory(); pushed = true; }
          applyBadgeNumber(set, v);
          chip.textContent = v;
          render();
          scheduleSave();
        });
        inp.addEventListener("blur", () => { inp.value = line.number || ""; });
        const row = h("label", { class: "scheme-field scheme-badge-row" }, [chip, inp]);
        Object.assign(row.style, { flexDirection: "row", alignItems: "center", gap: "8px" });
        box.append(row);
      }
      if (targets.some(({ st, line }) => {
        const { x, y } = badgeOffset(st.badge, line.id);
        return x || y;
      })) box.append(button("schemeBadgeReset", () => {
        pushHistory();
        targets.forEach(({ st, line }) => setBadgeOffset(st.badge, line.id, { x: 0, y: 0 }));
        changed();
      }));
      box.append(button("schemeBadgeHide", hideSelectedBadges));
      if (targets.every(({ st }) => st === targets[0].st)) {
        box.append(button("schemeBadgeSelectStation", () => {
          sel = { kind: "station", id: targets[0].st.id };
          renderOverlay();
          renderProps();
        }));
      }
      return;
    }
    if (tool === "terrain" && !sel && !group) {
      box.append(...terrainFields());
      return;
    }
    if (tool === "icon" && !sel && !group) {
      box.append(title("schemePropShape_icon"), h("p", { class: "hint small", text: tt("schemeToolHint_icon") }), ...iconFields(iconPick, true));
      return;
    }
    if (sel && sel.kind === "shape") {
      const sh = project.shapes.find((s) => s.id === sel.id);
      if (!sh) { sel = null; return; }
      box.append(
        title("schemePropShape_" + sh.type),
        ...shapeFields(sh),
        styleButtons(),
        h("div", { class: "scheme-btn-row" }, [
          button("schemeToFront", () => moveShapeOrder(sh, true)),
          button("schemeToBack", () => moveShapeOrder(sh, false)),
          button("schemeDuplicate", () => duplicateShape(sh)),
        ]),
        button("schemeDelete", deleteSelection, "secondary-btn danger"),
      );
      return;
    }
    if (sel && sel.kind === "node") {
      const n = project.lines.filter((l) => l.points.some((q) => q.x === sel.x && q.y === sel.y)).length;
      box.append(
        title("schemePropNode"),
        h("p", { class: "hint small", text: tt("schemeNodeHint", { n }) }),
        button("schemeDeleteVertex", deleteSelection, "secondary-btn danger"),
      );
      return;
    }
    if (sel && sel.kind === "line") {
      const line = project.lines.find((l) => l.id === sel.id);
      if (!line) { sel = null; return; }
      const offsetVal = h("span", { class: "scheme-offset-val", text: String(line.offset) });
      const bump = (d) => () => { pushHistory(); line.offset = Math.max(-8, Math.min(8, line.offset + d)); shareGroupProps(line); offsetVal.textContent = String(line.offset); render(); scheduleSave(); };
      box.append(
        title("schemePropLine"),
        inspectorGroup(
          field("schemeFieldName", textInput(line.name, (v) => { line.name = v; })),
          field("schemeFieldNumber", textInput(line.number, (v) => { line.number = v; })),
        ),
        inspectorSection("schemePropLook",
          inspectorGroup(
            inspectorPair(
              field("schemeFieldColor", colorInput(line.color, (v) => { line.color = v; shareGroupProps(line); })),
              field("schemeFieldDash", selectInput(line.dash, C().DASHES.map((d) => [d, tt("schemeDash_" + d)]), (v) => { line.dash = v; shareGroupProps(line); })),
            ),
            field("schemeFieldWidth", numInput(line.width, 1, 30, (v) => { line.width = v === "" ? null : Math.max(1, Math.min(30, Number(v) || 1)); shareGroupProps(line); }, String(project.style.lineWidth))),
          ),
        ),
        inspectorSection("schemeSectionGeometry",
          inspectorGroup(
            sharedVertexField(),
            h("p", { class: "hint small", text: tt("schemeLineEditHint") }),
          ),
          inspectorGroup(
            h("div", { class: "scheme-field" }, [
              h("span", { text: tt("schemeFieldLayer") }),
              h("div", { class: "scheme-btn-row" }, lineOrderActions(line).map(({ label, disabled, run }) =>
                h("button", { type: "button", class: "secondary-btn", text: label, disabled, onclick: run }))),
            ]),
            h("div", { class: "scheme-field" }, [
              h("span", { text: tt("schemeFieldOffset") }),
              h("span", { class: "scheme-offset", role: "group", "aria-label": tt("schemeFieldOffset") }, [
                h("button", { type: "button", class: "icon-btn", text: "−", "aria-label": "−", onclick: bump(-1) }), offsetVal,
                h("button", { type: "button", class: "icon-btn", text: "+", "aria-label": "+", onclick: bump(1) }),
              ]),
            ]),
          ),
        ),
        styleButtons(),
      );
      if (line.group) {
        const n = project.lines.filter((l) => l.group === line.group).length;
        box.append(
          h("p", { class: "hint small", text: tt("schemeMergedInfo", { n }) }),
          button("schemeUnmergeOne", () => unmergeLines(new Set([line.id]))),
        );
      }
      if (sel.vidx != null) box.append(button("schemeDeleteVertex", deleteSelection));
      if (line.mtrRouteIds && line.mtrRouteIds.length) box.append(button("schemeOpenRoute", () => openRoute(line.mtrRouteIds[0])));
      box.append(button("schemeDeleteLine", () => { sel = { kind: "line", id: line.id }; deleteSelection(); }, "secondary-btn danger"));
      return;
    }
    if (sel && sel.kind === "transfer") {
      const tr = project.transfers.find((x) => x.id === sel.id);
      if (!tr) { sel = null; return; }
      box.append(title("schemePropTransfer"));
      box.append(field("schemeFieldTransferStyle", selectInput(tr.style || "", [["", tt("schemeTrStyle_default")], ...C().TRANSFER_STYLES.map((x) => [x, tt("schemeTrStyle_" + x)])], (v) => { tr.style = v; })));
      tr.stationIds.forEach((id) => {
        const st = project.stations.find((s) => s.id === id);
        if (st) box.append(h("div", { class: "scheme-props-item", text: st.name || id }));
      });
      box.append(button("schemeDelete", deleteSelection, "secondary-btn danger"));
      return;
    }
    if (sel?.kind === "legend") {
      box.append(...legendSections());
      return;
    }
    box.append(h("p", { class: "scheme-inspector-empty", text: tt("schemeInspectorSelectObject") }));
  }

  function renderMapProps(box) {
    const st = project.style;
    box.append(
      inspectorGroup(
        field("schemeFieldTitle", textInput(project.title, (v) => { project.title = v; })),
        h("p", { class: "hint small", text: tt("schemeStats", { lines: project.lines.length, stations: project.stations.length, transfers: project.transfers.length }) }),
      ),
      inspectorSection("schemeSectionGeometry",
        inspectorGroup(
          h("div", { class: "scheme-field" }, [
            h("span", { text: tt("schemeFieldMapScale") }),
            h("div", { class: "scheme-btn-row" }, [
              h("button", { type: "button", class: "secondary-btn", text: "−", title: tt("schemeMapScaleDown"), "aria-label": tt("schemeMapScaleDown"), onclick: () => scaleMap(0.5) }),
              h("button", { type: "button", class: "secondary-btn", text: "+", title: tt("schemeMapScaleUp"), "aria-label": tt("schemeMapScaleUp"), onclick: () => scaleMap(2) }),
            ]),
          ]),
          sharedVertexField(),
        ),
        inspectorGroup(
          field("schemeFieldLineWidth", slider(st.lineWidth, 1, 24, 1, (v) => { st.lineWidth = v; })),
          field("schemeFieldLaneGap", slider(st.laneGap, 0, 8, 0.5, (v) => { st.laneGap = v; })),
          field("schemeFieldCorner", slider(st.cornerRadius, 0, 60, 1, (v) => { st.cornerRadius = v; })),
        ),
      ),
      inspectorSection("schemeSectionStations",
        inspectorGroup(
          field("schemeFieldStationScale", slider(st.stationScale, 0.3, 3, 0.1, (v) => { st.stationScale = v; })),
          inspectorPair(
            field("schemeFieldStationFill", colorInput(st.stationFill, (v) => { st.stationFill = v; })),
            field("schemeFieldStationStroke", colorInput(st.stationStroke, (v) => { st.stationStroke = v; })),
          ),
        ),
        inspectorGroup(
          field("schemeFieldTransferStyle", selectInput(st.transferStyle, C().TRANSFER_STYLES.map((x) => [x, tt("schemeTrStyle_" + x)]), (v) => { st.transferStyle = v; })),
          field("schemeFieldTransferScale", slider(st.transferScale, 0.2, 3, 0.1, (v) => { st.transferScale = v; })),
        ),
      ),
      inspectorSection("schemeSectionLabels",
        inspectorGroup(field("schemeFieldLabelAuto", checkInput(st.labelAuto, (v) => { st.labelAuto = v; }))),
        inspectorGroup(
          fontField(st),
          inspectorPair(
            field("schemeFieldLabelSize", numInput(st.labelSize, 6, 48, (v) => { st.labelSize = Math.max(6, Math.min(48, Number(v) || 12)); })),
            field("schemeFieldLabelColor", colorInput(st.labelColor, (v) => { st.labelColor = v; })),
          ),
        ),
      ),
      inspectorSection("schemePropBadge",
        inspectorGroup(
          field("schemeFieldEndStyle", selectInput(st.endStyle, C().END_STYLES.map((x) => [x, tt("schemeEndStyle_" + x)]), (v) => { st.endStyle = v; })),
          field("schemeFieldEndSize", slider(st.endSize, 0.5, 3, 0.1, (v) => { st.endSize = v; })),
          field("schemeFieldEndOutline", checkInput(st.endOutline, (v) => { st.endOutline = v; })),
        ),
      ),
      inspectorSection("schemePropRicons", ...riconAllFields()),
      inspectorSection("schemeFieldBg", inspectorGroup(field("schemeFieldBg", colorInput(st.bg, (v) => { st.bg = v; })))),
      ...legendSections(),
      inspectorSection("schemeListStations", inspectorGroup(renameLists())),
    );
  }

  // ------------------------------------------------------------
  // Живые данные: конфликты на станциях и опоздания линий
  // ------------------------------------------------------------
  async function refreshLive() {
    if (!ui.live) return;
    const ids = [...new Set(project.stations.map((s) => s.mtrStationId).filter(Boolean))];
    const minInt = (typeof state !== "undefined" && state.minIntervalMin) || 3;
    const thr = (typeof settings !== "undefined" && settings.delayThresholdMin) || 3;
    const conflictStations = new Map();
    try {
      for (let i = 0; i < ids.length; i += 60) {
        const part = ids.slice(i, i + 60);
        const res = await fetch(`/api/analytics/conflict-scan?minIntervalMin=${minInt}&limit=200&ids=${encodeURIComponent(part.join(","))}`);
        if (!res.ok) continue;
        const body = await res.json();
        (body.conflicts || []).forEach((c) => conflictStations.set(c.stationId, c.conflictCount));
      }
      const delays = await fetch(`/api/analytics/live-delays?thresholdMin=${thr}`).then((r) => (r.ok ? r.json() : []));
      const delayedRoutes = new Map((Array.isArray(delays) ? delays : []).map((d) => [d.routeId, d.maxDeviationMs]));
      liveData = { conflictStations, delayedRoutes };
      if (ui.live) render();
    } catch (e) {
      console.warn(tt("schemeLiveError"), e);
    }
  }
  function setLive(on) {
    ui.live = !!on;
    if (el.liveToggle) el.liveToggle.checked = ui.live;
    clearInterval(liveTimer);
    liveTimer = null;
    if (ui.live) {
      refreshLive();
      liveTimer = setInterval(() => { if (visible()) refreshLive(); }, LIVE_REFRESH_MS);
    } else {
      liveData = null;
      render();
    }
  }

  // ------------------------------------------------------------
  // Построение, экспорт, публикация
  // ------------------------------------------------------------
  function setStatus(msg) { if (el.status) el.status.textContent = msg || ""; }

  function typeLabel(type) {
    // единые названия типов из приложения (Ship, Cable car, Airplane…), без эмодзи:
    // раньше boat_normal и cable_car_normal оба превращались в «Trains»
    if (typeof window.routeTypeName === "function") return window.routeTypeName(type);
    const m = /^(?:train|boat|cable_car|airplane)_(.+)$/.exec(type || "");
    return m ? m[1] : type;
  }

  async function loadSchemeData(force) {
    const server = typeof currentServerKey === "function" ? currentServerKey() : "";
    if (schemeData && schemeDataServer === server && !force) return schemeData;
    const res = await fetch("/api/scheme-data");
    const body = await res.json();
    if (!res.ok) throw new Error(body.error || res.status);
    if (typeof currentServerKey === "function" && server !== currentServerKey()) return loadSchemeData();
    schemeDataServer = server;
    schemeData = body;
    return body;
  }

  function renderRoutePicker(entry) {
    const picked = new Set(entry.routeIds);
    const search = h("input", { type: "search", placeholder: tt("schemeFindRoute"), "aria-label": tt("schemeFindRoute") });
    const list = h("div", { class: "scheme-route-choices" });
    const routes = schemeData.routes.filter((r) => r.stationIds.length >= 2);
    const count = h("span", { class: "hint small", role: "status" });
    const updateCount = () => {
      const n = routes.filter((r) => picked.has(r.id)).length;
      count.textContent = tt("schemePickedCount", { n });
    };
    const fill = () => {
      const q = search.value.trim().toLocaleLowerCase();
      const names = new Map(schemeData.stations.map((s) => [s.id, s.name]));
      const rows = [];
      for (const route of routes) {
        const ids = route.stationIds;
        const title = [route.number, route.name].filter(Boolean).join(" · ") || route.id;
        const stops = [names.get(ids[0]), names.get(ids[ids.length - 1])].filter(Boolean).join(" → ");
        if (!(title + " " + stops).toLocaleLowerCase().includes(q)) continue;
        const cb = h("input", { type: "checkbox", checked: picked.has(route.id) });
        cb.addEventListener("change", () => {
          if (cb.checked) picked.add(route.id); else picked.delete(route.id);
          entry.routeIds = [...picked];
          updateCount();
          scheduleSave();
        });
        rows.push(h("label", {}, [cb, h("span", {}, [h("strong", { text: title }), h("small", { text: stops })])]));
      }
      list.replaceChildren(...rows);
    };
    search.addEventListener("input", fill);
    fill();
    updateCount();
    el.typesPanel.append(search, count, list);
  }

  function renderTypes() {
    if (!el.typesPanel || !schemeData) return;
    const counts = new Map();
    for (const r of schemeData.routes) counts.set(r.type, (counts.get(r.type) || 0) + 1);
    const all = [...counts.keys()].sort();
    if (!ui.types) {
      const def = all.filter((x) => DEFAULT_TYPES.includes(x));
      ui.types = def.length ? def : all;
    }
    ensureSchemes();
    const entry = activeScheme();
    const mode = h("select", { "aria-label": tt("schemeBuildSource") }, [
      h("option", { value: "types", text: tt("schemeTypesBtn") }),
      h("option", { value: "routes", text: tt("schemeSpecificRoutes") }),
    ]);
    mode.value = Array.isArray(entry.routeIds) ? "routes" : "types";
    mode.addEventListener("change", () => {
      entry.routeIds = mode.value === "routes" ? [] : null;
      if (pop.built) showPopPreview(null);
      renderTypes();
      scheduleSave();
      el.typesPanel.querySelector("select").focus();
    });
    el.typesPanel.replaceChildren(mode);
    if (Array.isArray(entry.routeIds)) { renderRoutePicker(entry); return; }
    const selTypes = new Set(ui.types);
    el.typesPanel.append(...all.map((type) => {
      const cb = h("input", { type: "checkbox", checked: selTypes.has(type) });
      cb.addEventListener("change", () => {
        const s = new Set(ui.types);
        if (cb.checked) s.add(type); else s.delete(type);
        ui.types = [...s];
        scheduleSave();
      });
      return h("label", null, [cb, h("span", { text: " " + typeLabel(type) + " " }), h("span", { class: "hint small", text: `(${counts.get(type)})` })]);
    }));
  }

  // Что изменит пересборка из MTR: объекты MTR (по префиксу id) добавятся,
  // исчезнут или будут переименованы (имя MTR изменилось, а вручную не правилось)
  function diffProjects(oldP, newP) {
    const cmp = (olds, news, prefix) => {
      const o = new Map(olds.filter((x) => isMtr(x.id, prefix)).map((x) => [x.id, x]));
      const n = new Map(news.filter((x) => isMtr(x.id, prefix)).map((x) => [x.id, x]));
      const r = { added: [], removed: [], renamed: [] };
      for (const [id, x] of n) {
        if (!o.has(id)) r.added.push(x.name);
        else if ((o.get(id).name || "") !== (x.name || "")) r.renamed.push(`${o.get(id).name || "—"} → ${x.name || "—"}`);
      }
      for (const [id, x] of o) if (!n.has(id)) r.removed.push(x.name);
      return r;
    };
    const lines = cmp(oldP.lines, newP.lines, P_LINE);
    const stations = cmp(oldP.stations, newP.stations, P_ST);
    const trOld = new Set(oldP.transfers.filter((t) => isMtr(t.id, P_TR)).map((t) => t.id));
    const trNew = new Set(newP.transfers.filter((t) => isMtr(t.id, P_TR)).map((t) => t.id));
    const transfers = { added: [...trNew].filter((id) => !trOld.has(id)).length, removed: [...trOld].filter((id) => !trNew.has(id)).length };
    const cnt = (r) => r.added.length + r.removed.length + r.renamed.length;
    return { lines, stations, transfers, total: cnt(lines) + cnt(stations) + transfers.added + transfers.removed };
  }

  // Построение без применения: { next, diff }. next = результат buildFromMtr ({project, stats}),
  // diff — что изменится (null для первого построения, когда сравнивать не с чем).
  // null вместо результата — не выбран ни один тип маршрутов (статус уже выставлен)
  async function buildPreview() {
    const data = await loadSchemeData(true);
    renderTypes();
    const ids = activeScheme().routeIds;
    const picked = Array.isArray(ids) ? new Set(ids) : null;
    const routes = picked ? data.routes.filter((r) => picked.has(r.id)) : data.routes;
    const types = new Set(routes.filter((r) => r.stationIds.length >= 2 && (picked || ui.types.includes(r.type))).map((r) => r.type));
    if (picked && !types.size) { setStatus(tt("schemePickRoute")); return null; }
    if (!types.size) { setStatus(tt("schemeNoTypes")); return null; }
    const next = buildFromMtr({ ...data, routes }, types, project, { alignTol: ui.alignTol, compress: ui.compress, minGap: ui.minGap });
    // base — схема, с которой сравнивали: если она успела смениться (undo, другая схема), применять результат нельзя
    return { next, diff: next.stats.hadMtr ? diffProjects(project, next.project) : null, base: project };
  }

  function applyBuilt(next) {
    pushHistory();
    project = next.project;
    sel = null; group = null;
    changed();
    if (!next.stats.hadMtr) fitView();
    setStatus(tt(next.stats.hadMtr ? "schemeUpdated" : "schemeGenerated", next.stats) + (next.stats.compressSkipped ? " " + tt("schemeCompressSkipped") : ""));
    if (ui.live) refreshLive();
  }

  // Окно «Построить из MTR».
  // seq — «поколение» окна (меняется при открытии/закрытии): результат сборки, начатой раньше, игнорируется;
  // run — номер последнего запуска, только он возвращает кнопке рабочий вид
  const pop = { el: null, btn: null, go: null, cancel: null, built: null, busy: false, project: null, seq: 0, run: 0 };
  const popOpen = () => !!(pop.el && pop.el.classList.contains("open"));
  const POP_ROW_KEY = {
    "lines+": "nxBuildLinesAdd", "lines−": "nxBuildLinesDel", "lines≈": "nxBuildLinesRen",
    "stations+": "nxBuildStAdd", "stations−": "nxBuildStDel", "stations≈": "nxBuildStRen",
    "transfers+": "nxBuildTrAdd", "transfers−": "nxBuildTrDel",
  };

  function popMsg(text) { const m = document.getElementById("nxBuildMsg"); if (m) m.textContent = text || ""; }

  // Сегменты по <select>: select остаётся источником значения (его читают обработчики и
  // сохранение), сегмент пишет в него и шлёт change
  function renderPopSegs() {
    ["schemeAlignTol", "schemeCompress", "schemeMinGap"].forEach((id) => {
      const sel = document.getElementById(id);
      if (!sel) return;
      let seg = sel.nextElementSibling;
      if (!seg || !seg.classList.contains("nx-seg")) {
        seg = h("div", { class: "nx-seg", role: "group" });
        sel.after(seg);
      }
      seg.replaceChildren(...Array.from(sel.options).map((o) => h("button", {
        type: "button", class: o.value === sel.value ? "on" : "", text: o.textContent.trim(),
        onclick: () => { sel.value = o.value; sel.dispatchEvent(new Event("change", { bubbles: true })); renderPopSegs(); },
      })));
    });
  }

  function placePop() {
    if (!pop.el || !pop.btn) return;
    const r = pop.btn.getBoundingClientRect(), w = pop.el.offsetWidth || 384;
    pop.el.style.left = Math.max(8, Math.min(r.right - w, window.innerWidth - w - 8)) + "px";
    pop.el.style.top = Math.round(r.bottom + 8) + "px";
  }

  // Список изменений — в окне, на месте askBox: «+N … : имена», только DOM-API
  function showPopPreview(built) {
    pop.built = built;
    const box = document.getElementById("nxBuildDiff");
    const rows = document.getElementById("nxBuildDiffRows");
    if (box) box.classList.toggle("show", !!built);
    if (pop.go) pop.go.textContent = tt(built ? "schemeRebuildApply" : "nxBuildGo");
    if (!built || !rows) return;
    const list = window.EditorUi ? window.EditorUi.summarizeDiff(built.diff) : [];
    rows.replaceChildren(...list.map((r) => {
      const names = r.sample.length ? ": " + r.sample.join(" · ") + (r.n > r.sample.length ? "…" : "") : "";
      return h("div", { class: "nxbp-row" }, [
        h("span", { class: "nxbp-n " + (r.sign === "+" ? "add" : r.sign === "−" ? "del" : "ren"), text: r.sign + r.n }),
        h("span", { class: "nxbp-t", text: tt(POP_ROW_KEY[r.kind + r.sign]) + names }),
      ]);
    }));
  }

  function closePop() {
    if (!pop.el) return;
    pop.el.classList.remove("open");
    if (pop.btn) pop.btn.setAttribute("aria-expanded", "false");
    pop.built = null;
    pop.seq++;
  }

  function openPop() {
    if (!pop.el || !visible()) return;
    pop.project = project;
    pop.seq++; pop.run++;
    pop.busy = false; pop.go.disabled = false;
    showPopPreview(null);
    popMsg("");
    pop.cancel.textContent = tt("schemeAskCancel");
    pop.el.classList.add("open");
    pop.btn.setAttribute("aria-expanded", "true");
    renderPopSegs();
    placePop();
    if (!schemeData || (typeof currentServerKey === "function" && schemeDataServer !== currentServerKey())) {
      el.typesPanel.replaceChildren();
      loadSchemeData().then(renderTypes).catch((e) => { if (popOpen()) popMsg(e.message); });
    }
    pop.go.focus();
  }

  async function popGo() {
    if (pop.busy) return;
    const seq = pop.seq, run = ++pop.run;
    pop.busy = true; pop.go.disabled = true;
    try {
      if (pop.built) {
        const built = pop.built;
        // схема изменилась после предпросмотра (undo и т.п.) — он больше не соответствует
        if (built.base !== project) { showPopPreview(null); popMsg(tt("nxBuildStale")); return; }
        closePop();
        applyBuilt(built.next);
        return;
      }
      popMsg(tt("schemeGenerating"));
      const built = await buildPreview();
      if (seq !== pop.seq) return; // окно закрыли (и, возможно, открыли заново), пока строилось — результат устарел
      if (!built) { popMsg(tt(Array.isArray(activeScheme().routeIds) ? "schemePickRoute" : "schemeNoTypes")); return; }
      if (built.diff && built.diff.total) { popMsg(""); showPopPreview(built); return; }
      closePop();
      applyBuilt(built.next);
    } catch (e) {
      console.error("NetworkScheme.popGo failed:", e);
      if (seq === pop.seq) popMsg(tt("schemeGenerateError") + ": " + e.message);
      setStatus(tt("schemeGenerateError") + ": " + e.message);
    } finally {
      if (run === pop.run) { pop.busy = false; pop.go.disabled = false; }
    }
  }

  function initBuildPop() {
    pop.el = document.getElementById("nxSchemeBuildPop");
    pop.btn = document.getElementById("schemeGenerateBtn");
    pop.go = document.getElementById("nxBuildGo");
    pop.cancel = document.getElementById("nxBuildCancel");
    if (!pop.btn) return;
    if (!pop.el || !pop.go || !pop.cancel) { pop.btn.addEventListener("click", generate); return; }
    pop.btn.setAttribute("aria-haspopup", "dialog");
    pop.btn.setAttribute("aria-expanded", "false");
    pop.btn.addEventListener("click", () => {
      if (popOpen()) closePop(); else openPop();
    });
    pop.go.addEventListener("click", popGo);
    pop.cancel.addEventListener("click", () => { if (pop.built) setStatus(tt("schemeRebuildCancelled")); closePop(); });
    document.getElementById("nxBuildClose").addEventListener("click", closePop);
    // другие настройки или типы — прежний предпросмотр больше не соответствует
    pop.el.addEventListener("change", () => { if (pop.built) showPopPreview(null); });
    // «Новая пустая схема» (перенесена в окно): сам сброс — обработчик кнопки в init (он зарегистрирован позже, поэтому проверка отложена); окно закрываем, если схема сменилась
    document.getElementById("schemeResetBtn").addEventListener("click", () => setTimeout(() => { if (popOpen() && project !== pop.project) closePop(); }, 0));
    // Esc сначала закрывает окно и не доходит до onKey (иначе снялось бы выделение на схеме)
    window.addEventListener("keydown", (e) => {
      if (!popOpen()) return;
      if (!visible()) { closePop(); return; }
      if (e.key === "Escape" || e.code === "Escape") { e.preventDefault(); e.stopPropagation(); closePop(); }
    }, true);
    // клик вне окна закрывает его (по самой кнопке переключает её обработчик click)
    document.addEventListener("mousedown", (e) => {
      if (!popOpen()) return;
      if (!visible()) { closePop(); return; }
      if (!pop.el.contains(e.target) && !pop.btn.contains(e.target)) closePop();
    }, true);
    window.addEventListener("resize", () => { if (popOpen()) placePop(); });
  }

  // ------------------------------------------------------------
  // Новый вид: строка документа — переключатель схем и меню «Экспорт».
  // Сами кнопки (новая / переименовать / …, экспорт, отмена, «Живые данные», «Поделиться») переносит
  // в #nxEdDoc / #nxEdActions nxEditorShell (NX_ED_MOVES.scheme), здесь — меню и сводка.
  // Названия схем и сводка выводятся только через DOM-API (имена приходят с сервера MTR)
  // ------------------------------------------------------------
  const docMenus = [];
  const docMenuIsOpen = (m) => m.wrap.classList.contains("open");
  function closeDocMenus(except) {
    docMenus.forEach((m) => {
      if (m === except || !docMenuIsOpen(m)) return;
      m.wrap.classList.remove("open");
      m.btn.setAttribute("aria-expanded", "false");
    });
  }
  function openDocMenu(m) {
    closeDocMenus(m);
    if (m.onOpen) m.onOpen();
    m.wrap.classList.add("open");
    m.btn.setAttribute("aria-expanded", "true");
    const first = m.menu.querySelector('[aria-checked="true"]') || m.menu.querySelector("button:not(:disabled)");
    if (first) first.focus();
  }
  // Горячие клавиши холста не должны срабатывать в меню: открытое меню забирает все клавиши,
  // а на кнопке-переключателе — Пробел и Enter (иначе Пробел включает «панорамирование» и гасит клик)
  function docMenuOwns(e) {
    return docMenus.some((m) => m.wrap.contains(e.target) && (docMenuIsOpen(m) || e.code === "Space" || e.code === "Enter"));
  }
  function updateDocName() {
    const n = document.getElementById("nxSchemeDocName"), cur = activeScheme();
    if (n && cur && n.textContent !== cur.name) n.textContent = cur.name;
  }
  // «N линий · M станций» — моно-строка под названием
  function updateDocStats() {
    const box = el.docStats || (el.docStats = document.getElementById("nxSchemeDocStats"));
    if (!box || !project) return;
    const nl = project.lines.length, ns = project.stations.length;
    const w = (n, kind) => (typeof pluralWord === "function" ? pluralWord(n, kind) : kind);
    const text = `${nl} ${w(nl, "line")} · ${ns} ${w(ns, "station")}`;
    if (box.textContent !== text) box.textContent = text;
  }
  // Пункты меню схем: название + число станций; щелчок — switchScheme
  function renderSchemeMenu() {
    const list = document.getElementById("nxSchemeDocList");
    if (!list) return;
    list.replaceChildren(...schemes.map((s) => {
      const on = s.id === activeId;
      const p = on ? project : s.project;
      return h("button", {
        type: "button", role: "menuitemradio", "aria-checked": on ? "true" : "false",
        class: "nx-mi" + (on ? " on" : ""), title: s.name,
        onclick: () => { closeDocMenus(); switchScheme(s.id); },
      }, [
        h("span", { class: "nx-mi-ck", text: on ? "✓" : "" }),
        h("span", { class: "nx-mi-name", text: s.name }),
        h("span", { class: "nx-mi-n", text: String(p && p.stations ? p.stations.length : 0) }),
      ]);
    }));
    const menu = document.getElementById("nxSchemeDocMenu");
    if (menu) menu.setAttribute("aria-label", tt("nxSchemeMapsMenu"));
    updateDocName();
    updateDocStats();
    if (el.schemeDelBtn) el.schemeDelBtn.disabled = schemes.length < 2;
  }
  function initDocBar() {
    [["nxSchemeDocWrap", "nxSchemeDocBtn", "nxSchemeDocMenu", renderSchemeMenu], ["nxSchemeExportWrap", "nxSchemeExportBtn", "nxSchemeExportMenu", null]].forEach(([w, b, m, onOpen]) => {
      const wrap = document.getElementById(w), btn = document.getElementById(b), menu = document.getElementById(m);
      if (!wrap || !btn || !menu) return;
      const mm = { wrap, btn, menu, onOpen };
      docMenus.push(mm);
      btn.addEventListener("click", () => { if (docMenuIsOpen(mm)) closeDocMenus(); else openDocMenu(mm); });
      // выбор пункта (кроме списка схем — он закрывает сам) закрывает меню
      menu.addEventListener("click", (e) => { if (e.target.closest("button:not(.nx-mi)")) closeDocMenus(); });
      menu.addEventListener("keydown", (e) => {
        const items = Array.from(menu.querySelectorAll("button:not(:disabled)"));
        const i = items.indexOf(document.activeElement);
        let n = -1;
        if (e.code === "ArrowDown") n = (i + 1) % items.length;
        else if (e.code === "ArrowUp") n = (i - 1 + items.length) % items.length;
        else if (e.code === "Home") n = 0;
        else if (e.code === "End") n = items.length - 1;
        if (n >= 0 && items.length) { e.preventDefault(); items[n].focus(); }
      });
      // фокус ушёл из меню (Tab) — закрыть; relatedTarget = null (щелчок по пустому месту меню) не считается
      wrap.addEventListener("focusout", (e) => { if (e.relatedTarget && !wrap.contains(e.relatedTarget)) closeDocMenus(); });
    });
    if (!docMenus.length) return;
    // Esc закрывает меню раньше onKey (иначе заодно снялось бы выделение на схеме); фокус — на кнопку
    window.addEventListener("keydown", (e) => {
      const open = docMenus.find(docMenuIsOpen);
      if (!open) return;
      if (!visible()) { closeDocMenus(); return; }
      if (e.key === "Escape" || e.code === "Escape") { e.preventDefault(); e.stopPropagation(); closeDocMenus(); open.btn.focus(); }
    }, true);
    document.addEventListener("mousedown", (e) => {
      const open = docMenus.find(docMenuIsOpen);
      if (!open) return;
      if (!visible() || !open.wrap.contains(e.target)) closeDocMenus();
    }, true);
    renderSchemeMenu();
  }

  function resetScheme() {
    if (!confirm(tt("schemeResetConfirm"))) return;
    pushHistory();
    const view = project.view;
    project = C().emptyProject();
    project.view = view;
    sel = null; group = null;
    changed();
    setStatus("");
  }

  function download(blob, name) {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  }
  function exportSvg() {
    download(new Blob([C().toSvgString(project)], { type: "image/svg+xml" }), `network-map-${Date.now()}.svg`);
  }
  async function exportPng() {
    try {
      download(await C().toPngBlob(project, 2), `network-map-${Date.now()}.png`);
    } catch (e) {
      setStatus(tt("schemeExportError") + ": " + e.message);
    }
  }

  // ------------------------------------------------------------
  // «Поделиться»: автономный HTML-файл и просмотр в системном браузере
  // ------------------------------------------------------------
  function isEmpty() { return !project.stations.length && !project.lines.length; }
  function fileBaseName() {
    const name = (activeScheme() && activeScheme().name) || project.title || "network-map";
    return name.replace(/[\\/:*?"<>|\x00-\x1f]+/g, "_").trim().slice(0, 80) || "network-map";
  }
  // map.html + schemeCore.js + данные схемы в одном файле: открывается в любом
  // браузере (и на телефоне) без интернета, приложения и хостинга
  async function buildStandaloneHtml() {
    const get = async (u) => {
      const r = await fetch(u, { cache: "no-store" });
      if (!r.ok) throw new Error(`${u}: ${r.status}`);
      return r.text();
    };
    const [page, core, icons, watermark] = await Promise.all([get("map.html"), get("schemeCore.js"), get("mapIcons.js"), get("exportWatermark.js")]);
    const ICON_TAG = '<script src="mapIcons.js"></script>';
    const LZ_TAG = '<script src="vendor/lz-string.min.js"></script>';
    const CORE_TAG = '<script src="schemeCore.js"></script>';
    if (!page.includes(LZ_TAG) || !page.includes(CORE_TAG)) throw new Error("map.html");
    // JSON внутри <script>: «<» экранируем, чтобы данные не закрыли тег
    const data = JSON.stringify(C().toPublished(project)).replace(/</g, "\\u003c");
    const code = (icons + "\n" + watermark + "\n" + core).replace(/<\/script/gi, "<\\/script");
    // функции-замены: в коде и данных могут встретиться «$&» и т.п.
    return page
      .replace(LZ_TAG, () => "")
      .replace(ICON_TAG, () => "")
      .replace('<script src="exportWatermark.js"></script>', () => "")
      .replace(CORE_TAG, () => `<script type="application/json" id="mapData">${data}</script>\n<script>\n${code}\n</script>`);
  }
  async function saveHtml() {
    try {
      const html = await buildStandaloneHtml();
      download(new Blob([html], { type: "text/html" }), fileBaseName() + ".html");
      el.shareStatus.textContent = tt("schemeHtmlSaved", { kb: Math.ceil(html.length / 1024) });
    } catch (e) {
      el.shareStatus.textContent = tt("schemeExportError") + ": " + e.message;
    }
  }

  // Вкладка браузера с map.html#v=<id схемы> опрашивает /api/scheme-view/<id>;
  // после «Открыть в браузере» каждая правка схемы уходит туда сама.
  const viewOpened = new Set();
  let viewPushTimer = 0;
  async function pushView(id) {
    const r = await fetch("/api/scheme-view", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, data: C().toPublished(project) }),
    });
    if (!r.ok) throw new Error((await r.json().catch(() => ({}))).error || r.status);
  }
  function scheduleViewPush() {
    if (!viewOpened.has(activeId)) return;
    clearTimeout(viewPushTimer);
    const id = activeId;
    viewPushTimer = setTimeout(() => {
      if (id === activeId) pushView(id).catch((e) => console.warn("scheme view push:", e.message));
    }, VIEW_PUSH_DELAY);
  }
  async function openInBrowser() {
    try {
      await pushView(activeId);
      viewOpened.add(activeId);
      // в Electron window.open уходит в системный браузер (setWindowOpenHandler)
      window.open(`${location.origin}/map.html#v=${encodeURIComponent(activeId)}`, "_blank");
      el.shareStatus.textContent = tt("schemeBrowserOpened");
    } catch (e) {
      el.shareStatus.textContent = tt("schemeExportError") + ": " + e.message;
    }
  }

  function openPublish() {
    if (isEmpty()) { setStatus(tt("schemePublishEmpty")); return; }
    el.shareStatus.textContent = "";
    el.publishOverlay.style.display = "flex";
  }
  function closePublish() { el.publishOverlay.style.display = "none"; }

  // ------------------------------------------------------------
  // Режимы вкладки и инициализация
  // ------------------------------------------------------------
  // ------------------------------------------------------------
  // Объединение линий
  // ------------------------------------------------------------
  // Полосы в пучках заново — по геометрии (вершины = «станции» для
  // assignLanes). Применяются к линиям из MTR и объединённым; нарисованные
  // вручную остаются как есть.
  function relayoutLanes() {
    const pos = new Map();
    // вершина без станции — узел "~": в развилке там полосы сохраняют
    // позиции (без ступеньки), как в buildFromMtr
    const stKeys = new Set(project.stations.map(pkey));
    const stops = new Map(project.stations.map((s) => [pkey(s), new Set(s.lineIds)]));
    const passes = new Map(project.stations.filter((s) => s.passLineIds.length)
      .map((s) => [pkey(s), new Set(s.passLineIds)]));
    splitOverlaps(project.lines.filter((l) => l.points.length >= 2 && !l.hidden), insertPoint);
    const tmp = project.lines.filter((l) => l.points.length >= 2 && !l.hidden).map((l) => {
      const ids = [];
      l.points.forEach((q) => {
        const k = (stKeys.has(pkey(q)) ? "" : "~") + pkey(q);
        pos.set(k, { x: q.x, y: q.y });
        if (!ids.length || ids[ids.length - 1] !== k) ids.push(k);
      });
      return { ref: l, id: l.id, group: l.group, points: l.points, mtrStationIds: ids };
    });
    assignLanes(tmp, pos, stops, passes);
    compactLanes(tmp);
    tmp.forEach((t) => { if (isMtr(t.ref.id, P_LINE) || t.ref.group) t.ref.lanes = t.lanes; });
  }

  const mergePick = new Set();
  // Спокойные, но контрастные цвета для объединённых линий
  const GROUP_COLORS = ["#4e79a7", "#e15759", "#59a14f", "#f28e2b", "#b07aa1", "#76b7b2", "#edc948", "#9c755f", "#d37295", "#8c8c3a", "#5778a4", "#a0a0a0"];
  const rgb = (hex) => {
    const h6 = hex.replace("#", "");
    const f6 = h6.length === 3 ? h6.split("").map((ch) => ch + ch).join("") : h6.slice(0, 6);
    const n = parseInt(f6, 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  };
  const colorDist = (a, b) => { const p = rgb(a), q = rgb(b); return Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]); };
  // цвет из палитры, максимально далёкий от уже используемых другими линиями
  function pickGroupColor(exceptLines) {
    const used = project.lines.filter((l) => !exceptLines.includes(l)).map((l) => l.color);
    let best = GROUP_COLORS[0], bestD = -1;
    for (const col of GROUP_COLORS) {
      const d = used.length ? Math.min(...used.map((u) => colorDist(col, u))) : 999;
      if (d > bestD) { bestD = d; best = col; }
    }
    return best;
  }
  // Линия вместе со всей своей группой: цвет, вид, толщина и сдвиг — общие
  const groupOf = (line) => (line.group ? project.lines.filter((l) => l.group === line.group) : [line]);
  const GROUP_SHARED = ["color", "width", "dash", "offset"];
  function shareGroupProps(line) {
    if (!line.group) return;
    groupOf(line).forEach((l) => { if (l !== line) GROUP_SHARED.forEach((k) => { l[k] = line[k]; }); });
  }
  // Чтобы общие участки совпадали по перегонам, вершины одного маршрута
  // группы, лежащие на отрезке другого, вставляются и в него
  function splitAtMemberVertices(members) {
    for (const l of members) {
      for (const o of members) {
        if (o === l) continue;
        for (const q of o.points.slice()) {
          if (l.points.some((p) => p.x === q.x && p.y === q.y)) continue;
          const near = C().nearestOnPolyline(l.points, q);
          if (near && near.dist < 0.5) insertPoint(l, near.seg + 1, { x: q.x, y: q.y });
        }
      }
    }
  }

  function mergeLines() {
    const picked = project.lines.filter((l) => mergePick.has(l.id));
    // вместе с теми, кто уже в одной группе с выбранными
    const groups = new Set(picked.map((l) => l.group).filter(Boolean));
    const members = project.lines.filter((l) => mergePick.has(l.id) || (l.group && groups.has(l.group)));
    if (members.length < 2) { setStatus(tt("schemeMergeNeed")); return; }
    pushHistory();
    // цвет и параметры группы — от ПЕРВОЙ отмеченной пользователем линии
    const first = [...mergePick].map((id) => project.lines.find((l) => l.id === id)).find(Boolean);
    const master = first || members[0];
    const gid = master.group || members.map((l) => l.group).find(Boolean) || "g" + Date.now().toString(36);
    const color = master.color;
    members.forEach((l) => { l.group = gid; l.color = color; l.width = master.width; l.dash = master.dash; l.offset = master.offset; });
    splitAtMemberVertices(members);
    relayoutLanes();
    mergePick.clear();
    changed();
    setStatus(tt("schemeMerged", { n: members.length }));
  }

  function unmergeLines(ids) {
    const lines = project.lines.filter((l) => ids.has(l.id) && l.group);
    if (!lines.length) return;
    pushHistory();
    lines.forEach((l) => { l.group = ""; });
    relayoutLanes();
    changed();
    setStatus(tt("schemeUnmerged", { n: lines.length }));
  }

  // ------------------------------------------------------------
  // Несколько схем
  // ------------------------------------------------------------
  const uid = () => "s" + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
  const activeScheme = () => schemes.find((s) => s.id === activeId);

  function ensureSchemes() {
    if (!project) project = C().emptyProject();
    if (!schemes.length) {
      activeId = uid();
      schemes = [{ id: activeId, name: tt("schemeDefaultName", { n: 1 }), project, types: ui.types }];
    }
    if (!activeScheme()) activeId = schemes[0].id;
  }
  // Текущее рабочее состояние → запись активной схемы
  function syncActive() {
    const e = activeScheme();
    if (!e) return;
    e.project = project;
    e.types = ui.types;
  }
  function switchScheme(id) {
    if (id === activeId) return;
    const e = schemes.find((s) => s.id === id);
    if (!e) return;
    syncActive();
    activeId = id;
    project = e.project;
    mergePick.clear();
    routeInspectorQuery = "";
    ui.types = e.types || null;
    undoStack = []; redoStack = [];
    clearSelection();
    liveData = null;
    renderSchemeMenu();
    if (schemeData) renderTypes();
    changed();
    if (ui.live) refreshLive();
    setStatus("");
  }
  function newScheme() {
    askText(tt("schemeAskNewScheme"), tt("schemeDefaultName", { n: schemes.length + 1 }), (name) => {
      syncActive();
      const e = { id: uid(), name: name.trim() || tt("schemeDefaultName", { n: schemes.length + 1 }), project: C().emptyProject(), types: null };
      schemes.push(e);
      switchScheme(e.id);
      scheduleSave();
    });
  }
  // Схема станции из генератора табло: все маршруты через станцию, всех типов,
  // как новая схема; пользователь дорабатывает её здесь и жмёт «В табло»
  async function createStationScheme(stationId) {
    const data = await loadSchemeData(true);
    const routes = data.routes.filter((r) => (r.stationIds || []).includes(stationId));
    if (!routes.length) return false;
    const types = new Set(routes.map((r) => r.type));
    const st = data.stations.find((s) => s.id === stationId);
    syncActive();
    const e = { id: uid(), name: (st && st.name) || tt("schemeDefaultName", { n: schemes.length + 1 }), project: C().emptyProject(), types: [...types], routeIds: routes.map((r) => r.id) };
    schemes.push(e);
    switchScheme(e.id);
    const res = buildFromMtr({ stations: data.stations, routes }, types, project, { alignTol: ui.alignTol, compress: ui.compress, minGap: ui.minGap });
    project = res.project;
    e.project = project;
    sel = null; group = null;
    renderTypes();
    changed();
    scheduleSave();
    setMode("scheme");
    setTimeout(() => { fitView(); if (typeof updateNextPageTitle === "function") updateNextPageTitle(); }, 120);
    return true;
  }
  function duplicateScheme() {
    syncActive();
    const cur = activeScheme();
    const copy = { id: uid(), name: cur.name + " (2)", project: C().normalize(JSON.parse(JSON.stringify(cur.project))), types: cur.types ? [...cur.types] : null, routeIds: cur.routeIds ? [...cur.routeIds] : null };
    schemes.push(copy);
    switchScheme(copy.id);
    scheduleSave();
  }
  function renameScheme() {
    const cur = activeScheme();
    askText(tt("schemeAskRenameScheme"), cur.name, (name) => {
      if (name.trim()) { cur.name = name.trim(); renderSchemeMenu(); scheduleSave(); }
    });
  }
  function deleteScheme() {
    if (schemes.length < 2) return;
    if (!confirm(tt("schemeDeleteConfirm", { name: activeScheme().name }))) return;
    const i = schemes.findIndex((s) => s.id === activeId);
    schemes.splice(i, 1);
    const next = schemes[Math.max(0, i - 1)];
    activeId = null;
    activeId = next.id;
    project = next.project;
    mergePick.clear();
    routeInspectorQuery = "";
    ui.types = next.types || null;
    undoStack = []; redoStack = [];
    clearSelection();
    renderSchemeMenu();
    if (schemeData) renderTypes();
    changed();
    scheduleSave();
  }

  // ------------------------------------------------------------
  // Вставка в «Табло»
  // ------------------------------------------------------------
  async function sendToBoard() {
    if (!window.BoardEditor || typeof window.BoardEditor.insertImageDataUrl !== "function") return;
    if (!project.stations.length && !project.lines.length) { setStatus(tt("schemePublishEmpty")); return; }
    try {
      const blob = await C().toPngBlob(project, 2, false);
      const url = await new Promise((resolve, reject) => {
        const r = new FileReader();
        r.onload = () => resolve(r.result);
        r.onerror = () => reject(r.error);
        r.readAsDataURL(blob);
      });
      setMode("timetable");
      if (typeof updateNextPageTitle === "function") updateNextPageTitle();
      scheduleSave();
      // холст табло живёт в соседнем режиме — даём ему показаться
      setTimeout(() => {
        const ok = window.BoardEditor.insertImageDataUrl(url);
        setStatus(tt(ok ? "schemeToBoardDone" : "schemeToBoardFail"));
      }, 50);
    } catch (e) {
      setStatus(tt("schemeExportError") + ": " + e.message);
    }
  }

  function setMode(mode) {
    ui.mode = mode === "scheme" ? "scheme" : "timetable";
    const scheme = ui.mode === "scheme";
    el.timetable.style.display = scheme ? "none" : "";
    el.scheme.style.display = scheme ? "" : "none";
    if (scheme) {
      // SVG скрыт до показа режима — размеры известны только после кадра
      requestAnimationFrame(() => { render(); renderProps(); });
      if (!schemeData) loadSchemeData().then(renderTypes).catch((e) => setStatus(e.message));
      if (ui.live) refreshLive();
    }
  }

  function selectMode(mode) {
    if (!initialized) return;
    setMode(mode);
    scheduleSave();
  }

  function onKey(e) {
    if (!visible()) return;
    // фокус в окне «Построить из MTR» (кнопки, сегменты): горячие клавиши холста не трогаем
    if (popOpen() && pop.el.contains(e.target)) return;
    // то же для меню строки документа (схемы, экспорт): открытое меню и Пробел / Enter на его кнопке
    if (docMenuOwns(e)) return;
    const tag = (e.target && e.target.tagName) || "";
    const inspectorHistory = e.target?.type === "radio" && el.props?.contains(e.target) &&
      (e.ctrlKey || e.metaKey) && (e.code === "KeyZ" || e.code === "KeyY");
    if (/INPUT|TEXTAREA|SELECT/.test(tag)) {
      // Esc в поле правой панели: снять фокус и дальше — снять выделение
      if (e.key === "Escape" && el.props && el.props.contains(e.target)) e.target.blur();
      else if (!inspectorHistory) return;
    }
    if ((e.key === " " || e.key === "Enter") && el.props?.contains(e.target) && e.target.closest("button")) return;
    // Горячие клавиши по физической клавише (e.code): с русской раскладкой e.key = «я», «н»…
    const code = e.code || "";
    let k = e.key.toLowerCase();
    if (/^Key[A-Z]$/.test(code)) k = code.slice(3).toLowerCase();
    else if (code === "Delete") k = "delete";
    if (e.code === "Space") { spaceDown = true; e.preventDefault(); return; }
    if ((e.ctrlKey || e.metaKey) && k === "z" && !e.shiftKey) { e.preventDefault(); undo(); return; }
    if ((e.ctrlKey || e.metaKey) && (k === "y" || (k === "z" && e.shiftKey))) { e.preventDefault(); redo(); return; }
    if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.code === "KeyC") { e.preventDefault(); copyStyle(); return; }
    if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.code === "KeyV") { e.preventDefault(); pasteStyle(); return; }
    if ((e.ctrlKey || e.metaKey) && !e.shiftKey && !e.altKey && !e.target?.isContentEditable) {
      if ((k === "c" && copySelectedShapes()) || (k === "v" && pasteShapeClipboard())) {
        e.preventDefault();
        return;
      }
    }
    if ((e.ctrlKey || e.metaKey) && e.code === "KeyA") {
      e.preventDefault();
      group = { stations: new Set(project.stations.map((s) => s.id)), nodes: new Set(), shapes: new Set(project.shapes.map((s) => s.id)) };
      sel = { kind: "group" };
      renderOverlay(); renderProps();
      return;
    }
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (k === "delete" || k === "backspace") { e.preventDefault(); deleteSelection(); return; }
    if (k === "f2") { e.preventDefault(); renameSelection(); return; }
    if (k === "escape") {
      if (drawing) { drawing = null; renderOverlay(); return; }
      clearSelection(); transferFirst = null; setTool("select"); renderOverlay(); renderProps(); return;
    }
    if (k === "enter" && drawing) { finishLine(); return; }
    const tools = { v: "select", l: "line", s: "station", t: "transfer", r: "rect", o: "ellipse", d: "shapeline", a: "text", i: "icon", b: "terrain" };
    if (tools[k]) setTool(tools[k]);
  }

  function onKeyUp(e) { if (e.code === "Space") spaceDown = false; }

  // ------------------------------------------------------------
  // Контекстное меню (ПКМ без сдвига) — весь код меню в этом блоке.
  // Пункты вызывают те же функции, что кнопки панели и горячие клавиши.
  // Только DOM-API: имена станций и линий приходят с сервера MTR.
  // ------------------------------------------------------------
  const CTX_CLICK_PX = 4;
  let ctxDown = null;        // { x, y, hit, w } — нажатие правой кнопки
  let ctxStack = [];         // открытые меню: [корневое, подменю, …]

  function ctxClose() {
    ctxStack.forEach((m) => m.remove());
    ctxStack = [];
  }

  // Элемент под курсором становится выделением (как в большинстве редакторов).
  // На пустом месте выделение остаётся: «вставить стиль» берёт его как цель.
  function ctxApplySelection(hit) {
    if (!hit) return;
    const k = hit.kind;
    if (k === "station" || k === "label" || k === "badge") {
      if (group && group.stations.has(hit.id)) sel = { kind: "group" };
      else { group = null; sel = { kind: "station", id: hit.id }; }
    } else if (k === "vertex") { group = null; sel = { kind: "line", id: hit.id, vidx: hit.idx }; }
    else if (k === "node") { group = null; sel = { kind: "node", x: hit.x, y: hit.y }; }
    else if (k === "line" || k === "shape" || k === "transfer") { group = null; sel = { kind: k, id: hit.id }; }
    else if (k === "legend") { group = null; sel = { kind: "legend", id: "legend" }; }
    renderOverlay();
    renderProps();
  }

  function ctxItemsFor(hit, w) {
    const it = (labelKey, run, o) => Object.assign({ label: tt(labelKey), run }, o || {});
    const SEP = { sep: true };
    const items = [];
    const k = hit && (hit.kind === "label" || hit.kind === "badge" ? "station" : hit.kind);
    const st = k === "station" ? project.stations.find((s) => s.id === hit.id) : null;
    if (st) {
      const inGroup = !!(group && group.stations.has(st.id));
      const many = inGroup ? [...group.stations].map((id) => project.stations.find((s) => s.id === id)).filter(Boolean) : [st];
      const setAll = (fn) => () => { pushHistory(); many.forEach(fn); changed(); };
      if (!inGroup) items.push(it("schemeCtxRename", renameSelection, { hint: "F2" }));
      items.push({
        label: tt("schemeFieldStationStyle"),
        sub: C().STATION_STYLES.map((s) => ({ label: tt("schemeStStyle_" + s), checked: st.style === s, run: setAll((o) => { o.style = s; }) })),
      });
      const subPos = C().LABEL_POS.map((s) => ({ label: tt("schemeLabelPos_" + s), checked: st.label.pos === s, run: setAll((o) => { o.label.pos = s; }) }));
      if (st.label.dx || st.label.dy) subPos.push(SEP, it("schemeLabelReset", setAll((o) => { o.label.dx = 0; o.label.dy = 0; })));
      items.push({ label: tt("schemeFieldLabelPos"), sub: subPos });
      const isEnd = project.lines.some((l) => st.lineIds.includes(l.id) && l.points.length > 1
        && [l.points[0], l.points[l.points.length - 1]].some((q) => q.x === st.x && q.y === st.y));
      const hideBadge = !st.badge.hide;
      if (isEnd) items.push(it(st.badge.hide ? "schemeCtxBadgeShow" : "schemeCtxBadgeHide", setAll((o) => { o.badge.hide = hideBadge; })));
      if (inGroup && group.stations.size >= 2) items.push(it("schemeAlignLine", alignGroupInLine));
      items.push(SEP);
      items.push(it("schemeCopyStyle", copyStyle));
      items.push(it("schemePasteStyle", pasteStyle, { disabled: !styleClip || styleClip.kind !== "station" }));
      if (!inGroup && st.mtrStationId) { items.push(SEP); items.push(it("schemeOpenSchedule", () => openStation(st.mtrStationId))); }
      items.push(SEP);
      items.push(it(many.length > 1 ? "schemeDeleteGroup" : "schemeDelete", deleteSelection, { danger: true }));
      return items;
    }
    if (k === "line") {
      const l = project.lines.find((x) => x.id === hit.id);
      if (!l) return items;
      items.push(it("schemeCtxRename", renameSelection, { hint: "F2" }));
      items.push(it("schemeCtxColor", () => {
        inspectorTab = "object";
        renderProps();
        const input = el.props?.querySelector('input[type="color"]');
        if (!input) return;
        input.scrollIntoView({ block: "nearest" });
        input.click();
      }));
      items.push(it("schemeCtxAddVertex", () => insertVertex(l.id, w)));
      items.push(...lineOrderActions(l));
      items.push(SEP);
      items.push(it(l.hidden ? "schemeCtxShowLine" : "schemeCtxHideLine", () => { pushHistory(); l.hidden = !l.hidden; relayoutLanes(); changed(); }));
      items.push(it(mergePick.has(l.id) ? "schemeCtxMergeUnmark" : "schemeCtxMergeMark", () => {
        if (mergePick.has(l.id)) mergePick.delete(l.id); else mergePick.add(l.id);
        renderProps();
      }));
      if (mergePick.size >= 2) items.push({ label: tt("schemeCtxMergeDo", { n: mergePick.size }), run: mergeLines });
      if (l.group) items.push(it("schemeUnmergeOne", () => unmergeLines(new Set([l.id]))));
      items.push(it("schemeCtxSelectStations", () => {
        const ids = new Set(groupOf(l).map((x) => x.id));
        const g = { stations: new Set(project.stations.filter((s) => s.lineIds.some((id) => ids.has(id))).map((s) => s.id)), nodes: new Set(), shapes: new Set() };
        if (!groupSize(g)) return;
        group = g; sel = { kind: "group" };
        renderOverlay(); renderProps();
      }));
      items.push(SEP);
      items.push(it("schemeCopyStyle", copyStyle));
      items.push(it("schemePasteStyle", pasteStyle, { disabled: !styleClip || styleClip.kind !== "line" }));
      if (l.mtrRouteIds && l.mtrRouteIds.length) { items.push(SEP); items.push(it("schemeOpenRoute", () => openRoute(l.mtrRouteIds[0]))); }
      items.push(SEP);
      items.push(it("schemeDeleteLine", deleteSelection, { danger: true }));
      return items;
    }
    if (k === "vertex" || k === "node") {
      items.push(it("schemeDeleteVertex", deleteSelection, { danger: true }));
      if (k === "vertex") items.push(it("schemeCtxSelectLine", () => { sel = { kind: "line", id: hit.id }; renderOverlay(); renderProps(); }));
      return items;
    }
    if (k === "shape") {
      const sh = project.shapes.find((x) => x.id === hit.id);
      if (!sh) return items;
      if (sh.type === "text") items.push(it("schemeCtxEditText", renameSelection, { hint: "F2" }));
      items.push(it("schemeDuplicate", () => duplicateShape(sh)));
      items.push(it("schemeToFront", () => moveShapeOrder(sh, true)));
      items.push(it("schemeToBack", () => moveShapeOrder(sh, false)));
      items.push(SEP);
      items.push(it("schemeCopyStyle", copyStyle));
      items.push(it("schemePasteStyle", pasteStyle, { disabled: !styleClip || styleClip.kind !== "shape" }));
      items.push(SEP);
      items.push(it("schemeDelete", deleteSelection, { danger: true }));
      return items;
    }
    if (k === "legend") {
      items.push(it("schemeCtxHideLegend", deleteSelection, { danger: true }));
      return items;
    }
    if (k === "transfer") {
      items.push(it("schemeDelete", deleteSelection, { danger: true }));
      return items;
    }
    // пустое место
    items.push(it("schemeCtxAddStation", () => addStationAt(w)));
    items.push(it("schemeCtxAddText", () => {
      pushHistory();
      const sh = defaultShape("text", Math.round(w.x), Math.round(w.y));
      project.shapes.push(sh);
      clearSelection();
      sel = { kind: "shape", id: sh.id };
      changed();
      askText(tt("schemeAskText"), sh.text, (v) => { sh.text = v; changed(); }, true);
    }));
    items.push(SEP);
    items.push(it("schemePasteStyle", pasteStyle, { disabled: !styleClip }));
    items.push(SEP);
    items.push(it("schemeCtxFit", fitView));
    items.push(it("schemeCtxUndo", undo, { hint: "Ctrl+Z", disabled: !undoStack.length }));
    items.push(it("schemeCtxRedo", redo, { hint: "Ctrl+Y", disabled: !redoStack.length }));
    return items;
  }

  function ctxPlace(menu, x, y) {
    menu.style.left = "0px"; menu.style.top = "0px";
    const r = menu.getBoundingClientRect();
    menu.style.left = Math.max(4, Math.min(x, window.innerWidth - r.width - 4)) + "px";
    menu.style.top = Math.max(4, Math.min(y, window.innerHeight - r.height - 4)) + "px";
  }

  function ctxBuild(items, x, y, depth, anchor) {
    // закрыть всё глубже указанного уровня
    while (ctxStack.length > depth) ctxStack.pop().remove();
    const menu = h("div", { class: "scheme-ctx", role: "menu", "aria-label": tt("schemeCtxMenu") });
    const rows = [];
    items.forEach((o) => {
      if (o.sep) { menu.append(h("div", { class: "scheme-ctx-sep", role: "separator" })); return; }
      const row = h("div", {
        class: "scheme-ctx-item" + (o.danger ? " danger" : "") + (o.disabled ? " disabled" : ""),
        role: "menuitem", tabindex: "-1", "aria-disabled": o.disabled ? "true" : null,
      });
      row.append(h("span", { class: "scheme-ctx-check", text: o.checked ? "✓" : "" }), h("span", { class: "scheme-ctx-label", text: o.label }));
      if (o.hint) row.append(h("span", { class: "scheme-ctx-hint", text: o.hint }));
      if (o.sub) { row.append(h("span", { class: "scheme-ctx-arrow", text: "›" })); row.setAttribute("aria-haspopup", "true"); }
      row._item = o;
      row.addEventListener("mouseenter", () => {
        if (o.disabled) return;
        row.focus();
        if (o.sub) ctxOpenSub(row); else while (ctxStack.length > depth + 1) ctxStack.pop().remove();
      });
      row.addEventListener("click", (e) => { e.stopPropagation(); ctxActivate(row); });
      rows.push(row);
      menu.append(row);
    });
    menu._rows = rows;
    document.body.appendChild(menu);
    ctxStack.push(menu);
    if (anchor) {
      // подменю: справа от пункта, а если не помещается — слева
      const ar = anchor.getBoundingClientRect();
      menu.style.left = "0px"; menu.style.top = "0px";
      const r = menu.getBoundingClientRect();
      const left = ar.right + r.width + 4 <= window.innerWidth ? ar.right - 2 : ar.left - r.width + 2;
      ctxPlace(menu, left, ar.top - 4);
    } else ctxPlace(menu, x, y);
    return menu;
  }

  function ctxOpenSub(row) {
    const depth = ctxStack.indexOf(row.parentElement) + 1;
    if (ctxStack[depth] && ctxStack[depth]._owner === row) return ctxStack[depth];
    const sub = ctxBuild(row._item.sub, 0, 0, depth, row);
    sub._owner = row;
    return sub;
  }

  function ctxActivate(row) {
    const o = row._item;
    if (!o || o.disabled) return;
    if (o.sub) { const s = ctxOpenSub(row); if (s && s._rows[0]) s._rows[0].focus(); return; }
    ctxClose();
    if (o.run) o.run();
  }

  function ctxOpen(hit, w, x, y) {
    ctxClose();
    ctxApplySelection(hit);
    const items = ctxItemsFor(hit, w);
    if (!items.length) return;
    const menu = ctxBuild(items, x, y, 0);
    const first = menu._rows.find((r) => !r._item.disabled);
    if (first) first.focus();
  }

  function ctxOnKey(e) {
    if (!ctxStack.length) return;
    const menu = ctxStack[ctxStack.length - 1];
    const rows = menu._rows.filter((r) => !r._item.disabled);
    const cur = rows.indexOf(document.activeElement);
    let handled = true;
    if (e.key === "Escape") { if (ctxStack.length > 1) ctxStack.pop().remove(); else ctxClose(); }
    else if (!rows.length) handled = false;
    else if (e.key === "ArrowDown") rows[(cur + 1) % rows.length].focus();
    else if (e.key === "ArrowUp") rows[(cur - 1 + rows.length) % rows.length].focus();
    else if (e.key === "Home") rows[0].focus();
    else if (e.key === "End") rows[rows.length - 1].focus();
    else if (e.key === "ArrowRight") { if (cur >= 0 && rows[cur]._item.sub) ctxActivate(rows[cur]); }
    else if (e.key === "ArrowLeft") { if (ctxStack.length > 1) { const o = menu._owner; ctxStack.pop().remove(); if (o) o.focus(); } }
    else if (e.key === "Enter" || e.key === " ") { if (cur >= 0) ctxActivate(rows[cur]); }
    else if (e.key === "Tab") ctxClose();
    else handled = false;
    if (handled) { e.preventDefault(); e.stopPropagation(); }
  }

  function ctxMenuInit() {
    // правая кнопка двигает схему (см. onMouseDown); если не сдвинули — меню
    el.svg.addEventListener("mousedown", (e) => {
      if (e.button !== 2 || tool === "terrain") return;
      ctxDown = { x: e.clientX, y: e.clientY, hit: hitOf(e), w: toWorld(e) };
    });
    window.addEventListener("mouseup", (e) => {
      if (e.button !== 2 || !ctxDown) return;
      const d = ctxDown;
      ctxDown = null;
      if (Math.hypot(e.clientX - d.x, e.clientY - d.y) > CTX_CLICK_PX || drawing) return;
      ctxOpen(d.hit, d.w, e.clientX, e.clientY);
    });
    document.addEventListener("mousedown", (e) => {
      if (ctxStack.length && !ctxStack.some((m) => m.contains(e.target))) ctxClose();
    }, true);
    document.addEventListener("keydown", ctxOnKey, true);
    el.svg.addEventListener("wheel", ctxClose, { passive: true });
    window.addEventListener("scroll", ctxClose, true);
    window.addEventListener("resize", ctxClose);
    window.addEventListener("blur", ctxClose);
  }

  function init() {
    if (initialized) return;
    const $ = (id) => document.getElementById(id);
    el.timetable = $("boardModeTimetable");
    el.scheme = $("boardModeScheme");
    el.svg = $("schemeSvg");
    el.props = $("schemeProps");
    el.status = $("schemeStatus");
    el.toolHint = $("schemeToolHint");
    el.typesPanel = $("schemeTypesPanel");
    el.liveToggle = $("schemeLiveToggle");
    el.zoomLabel = $("schemeZoomLabel");
    el.publishOverlay = $("schemePublishOverlay");
    el.shareStatus = $("schemeShareStatus");
    el.schemeDelBtn = $("schemeDelBtn");
    if (!el.scheme || !el.svg || !window.SchemeCore) return;
    initialized = true;
    if (!project) project = C().emptyProject();
    ensureSchemes();
    el.canvasBox = el.svg.parentElement;

    // Слои SVG: сетка → схема → оверлей редактора
    const mk = C().el;
    const defs = mk("defs", null, el.svg);
    el.gridPattern = mk("pattern", { id: "schemeGridPattern", patternUnits: "userSpaceOnUse", width: 24, height: 24 }, defs);
    el.gridDot = mk("circle", { cx: 0.5, cy: 0.5, r: 1, fill: "#cbd5e1" }, el.gridPattern);
    el.world = mk("g", null, el.svg);
    el.gridRect = mk("rect", { fill: "url(#schemeGridPattern)", "pointer-events": "none" }, el.world);
    el.scene = mk("g", null, el.world);
    el.overlay = mk("g", { class: "sc-overlay" }, el.world);

    el.svg.addEventListener("mousedown", onMouseDown);
    window.addEventListener("mousemove", onMouseMove);
    window.addEventListener("mouseup", onMouseUp);
    el.svg.addEventListener("wheel", onWheel, { passive: false });
    el.svg.addEventListener("dblclick", onDblClick);
    el.svg.addEventListener("mouseleave", () => { hoverPt = null; nodeHover = null; renderOverlay(); });
    document.addEventListener("keydown", onKey);
    document.addEventListener("keyup", onKeyUp);
    el.svg.addEventListener("contextmenu", (e) => e.preventDefault());
    ctxMenuInit();
    window.addEventListener("resize", () => { if (visible()) applyView(); });

    el.toolBtns = Array.from(document.querySelectorAll("#schemeTools [data-tool]"));
    el.toolBtns.forEach((b) => b.addEventListener("click", () => setTool(b.dataset.tool)));
    initBuildPop();
    initDocBar();
    $("schemeFitBtn").addEventListener("click", fitView);
    $("schemeZoomIn").addEventListener("click", () => zoomBy(1.25));
    $("schemeZoomOut").addEventListener("click", () => zoomBy(0.8));
    $("schemeUndoBtn").addEventListener("click", undo);
    $("schemeRedoBtn").addEventListener("click", redo);
    $("schemeExportPngBtn").addEventListener("click", exportPng);
    $("schemeExportSvgBtn").addEventListener("click", exportSvg);
    $("schemePublishBtn").addEventListener("click", openPublish);
    $("schemeResetBtn").addEventListener("click", resetScheme);
    el.liveToggle.addEventListener("change", () => { setLive(el.liveToggle.checked); scheduleSave(); });
    el.alignTol = $("schemeAlignTol");
    el.alignTol.value = String(ui.alignTol);
    el.alignTol.addEventListener("change", () => { ui.alignTol = Number(el.alignTol.value) || 0; scheduleSave(); });
    renderSchemeMenu();
    $("schemeNewBtn").addEventListener("click", newScheme);
    $("schemeRenameBtn").addEventListener("click", renameScheme);
    $("schemeDupBtn").addEventListener("click", duplicateScheme);
    el.schemeDelBtn.addEventListener("click", deleteScheme);
    el.compress = $("schemeCompress");
    el.compress.value = String(ui.compress);
    el.compress.addEventListener("change", () => { ui.compress = Number(el.compress.value) || 0; scheduleSave(); });
    el.minGap = $("schemeMinGap");
    el.minGap.value = String(ui.minGap);
    el.minGap.addEventListener("change", () => { ui.minGap = Number(el.minGap.value) || 0; scheduleSave(); });
    $("schemeToBoardBtn").addEventListener("click", sendToBoard);
    $("schemePublishClose").addEventListener("click", closePublish);
    el.publishOverlay.addEventListener("click", (e) => { if (e.target === el.publishOverlay) closePublish(); });
    $("schemeHtmlSave").addEventListener("click", saveHtml);
    $("schemeBrowserOpen").addEventListener("click", openInBrowser);

    setTool("select");
    setMode(ui.mode);
    if (ui.live) setLive(true);
  }

  function onLanguageChange() {
    if (!initialized) return;
    if (schemeData) renderTypes();
    if (popOpen()) { renderPopSegs(); showPopPreview(pop.built); pop.cancel.textContent = tt("schemeAskCancel"); }
    renderSchemeMenu();
    el.toolHint.textContent = tt("schemeToolHint_" + tool);
    renderProps();
  }

  function getPersistedState() {
    ensureSchemes();
    syncActive();
    return {
      project,
      ui: { mode: ui.mode, types: ui.types, live: ui.live, joinVertices: ui.joinVertices, alignTol: ui.alignTol, compress: ui.compress, minGap: ui.minGap, customIcons: ui.customIcons },
      schemes: schemes.map((e) => ({ id: e.id, name: e.name, project: e.project, types: e.types, routeIds: e.routeIds })),
      activeId,
    };
  }

  function applyPersistedState(s) {
    if (!s) return;
    const valid = (p) => p && typeof p === "object" && p.v === 1;
    if (Array.isArray(s.schemes) && s.schemes.some((e) => e && valid(e.project))) {
      schemes = s.schemes.filter((e) => e && valid(e.project)).map((e) => ({
        id: String(e.id || uid()).slice(0, 40), name: String(e.name || "").slice(0, 80) || tt("schemeDefaultName", { n: 1 }),
        project: window.SchemeCore.normalize(e.project), routeIds: Array.isArray(e.routeIds) ? e.routeIds.filter((id) => typeof id === "string") : null, types: Array.isArray(e.types) ? e.types : null,
      }));
      activeId = schemes.some((e) => e.id === s.activeId) ? s.activeId : schemes[0].id;
      project = activeScheme().project;
    } else if (valid(s.project)) {
      // проект без версии формата не загружаем
      project = window.SchemeCore.normalize(s.project);
      schemes = [];
    }
    if (s.ui && typeof s.ui === "object") {
      if (s.ui.mode) ui.mode = s.ui.mode;
      if (Array.isArray(s.ui.types)) ui.types = s.ui.types;
      ui.live = !!s.ui.live;
      ui.joinVertices = s.ui.joinVertices !== false;
      if ([0, 10, 15, 20].includes(s.ui.alignTol)) ui.alignTol = s.ui.alignTol;
      if ([0, 3, 5, 8].includes(s.ui.compress)) ui.compress = s.ui.compress;
      if (MIN_GAPS.includes(s.ui.minGap)) ui.minGap = s.ui.minGap;
      if (Array.isArray(s.ui.customIcons)) {
        ui.customIcons = s.ui.customIcons.slice(0, ICON_LIB_MAX).map((it) => ({
          id: String((it && it.id) || uid()).slice(0, 40), name: String((it && it.name) || "icon").slice(0, 40),
          img: window.SchemeCore.normalizeShape({ type: "icon", img: it && it.img }).img,
        })).filter((it) => it.img);
      }
    }
    ensureSchemes();
    // типы маршрутов — свойство схемы: у активной они перекрывают общие
    const act = activeScheme();
    if (act.types) ui.types = act.types; else act.types = ui.types;
    if (el.alignTol) el.alignTol.value = String(ui.alignTol);
    if (el.compress) el.compress.value = String(ui.compress);
    if (el.minGap) el.minGap.value = String(ui.minGap);
    if (initialized) {
      undoStack = []; redoStack = []; clearSelection();
      renderSchemeMenu();
      if (schemeData) renderTypes();
      setMode(ui.mode); setLive(ui.live);
    }
  }

  return { init, selectMode, getPersistedState, applyPersistedState, onLanguageChange, buildFromMtr, createStationScheme };
})();

window.NetworkScheme = NetworkScheme;
