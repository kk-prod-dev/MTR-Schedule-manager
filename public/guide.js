/* Раздел «Инструкции»: пошаговые руководства для новичков с иллюстрациями.
 *
 * Глобальный объект Guide, зависимостей от app.js нет (язык приходит аргументом).
 * Иллюстрации — SVG, нарисованные кодом: станции и маршруты в них ВЫДУМАННЫЕ
 * (Alpha, Birch, Cedar…), никаких реальных серверов. Цвета интерфейса берутся из CSS-переменных приложения.
 * Тексты: ru и en полностью; остальные языки показывают en (как и весь остальной интерфейс
 * для недостающих ключей).
 */
(function () {
  "use strict";

  // ---------------------------------------------------------------- вспомогательное
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const pick = (o, lang) => (o && (o[lang] || o.en || o.ru)) || "";

  // Подписи интерфейса самого раздела
  const UI = {
    ru: {
      hint: "Пошаговые инструкции для новичков: выберите тему, откройте её и повторяйте шаги по порядку. Все картинки нарисованы на выдуманных данных.",
      search: "Найти инструкцию…",
      none: "Ничего не найдено. Попробуйте другое слово.",
      steps: "шагов",
      min: "мин",
      level: ["Для новичков", "Средний уровень", "Продвинутый"],
      tip: "Совет",
      warn: "Важно",
      startHere: "Начните здесь",
      order: "Рекомендуемый порядок: «Быстрый старт» → «Как читать табло» → «Сдвинуть рейс» → «Конфликты». Остальное — по необходимости.",
    },
    en: {
      hint: "Step-by-step guides for beginners: pick a topic, open it and follow the steps in order. All pictures use made-up data.",
      search: "Find a guide…",
      none: "Nothing found. Try another word.",
      steps: "steps",
      min: "min",
      level: ["Beginner", "Intermediate", "Advanced"],
      tip: "Tip",
      warn: "Important",
      startHere: "Start here",
      order: "Suggested order: “Quick start” → “Reading the board” → “Move a trip” → “Conflicts”. The rest as needed.",
    },
  };

  // Языковые пакеты (guide-de.js и т.д.): Guide.addLang(lang, { ui, g: {id: {title, lead, steps: [{t, n}]}}, fig: {английская строка: перевод} })
  const PACKS = {};
  const BETA_STEPS = {
    ru: [
      "Совместимый MAGIC передаёт геометрию путей и фактические позиции составов. Выберите станцию на табло и откройте «Схему путей». Выберите состав на схеме или в списке, чтобы увидеть его данные и открыть карточку при наличии маршрута.",
      "История хранит до 24 часов позиций, записанных приложением во время работы. На шкале видны пропуски записи. Прогноз строится по расписанию и показывает расчётные позиции пунктиром. Нажмите «Сейчас», чтобы вернуться к текущим позициям.",
      "Над табло, графиком и проблемными местами переключайтесь между «Данными сервера» и «Локальным вариантом». «Список правок» показывает значения до и после и позволяет отменить правку или сбросить правки текущего сервера с подтверждением. Правки хранятся в профиле приложения и не отправляются в игру.",
    ],
    en: [
      "A compatible MAGIC server supplies track geometry and observed train positions. Select a station on the board and open Track diagram. Select a train on the diagram or in the list for details and a route card when the route is known.",
      "History contains up to 24 hours of positions recorded while the app was running. Gaps remain visible. The timetable forecast uses dashed markers for estimated positions. Press Now to return to live positions.",
      "Switch between Server data and Local version above the station board, train graph or problem areas. Changes shows before and after values. You can revert one edit or confirm a reset for the current server. Edits are saved in the app profile and never sent to the game.",
    ],
    de: [
      "Ein kompatibler MAGIC-Server liefert Gleisgeometrie und aktuelle Zugpositionen. Wähle einen Bahnhof auf der Abfahrtstafel und öffne den Gleisplan. Wähle einen Zug im Plan oder in der Liste, um seine Details und bei bekannter Linie die Linienkarte zu öffnen.",
      "Der Verlauf enthält bis zu 24 Stunden Zugpositionen, die bei laufender App aufgezeichnet wurden. Lücken bleiben sichtbar. Die Fahrplanprognose zeigt geschätzte Positionen mit gestrichelten Markierungen. Mit Jetzt kehrst du zu den aktuellen Positionen zurück.",
      "Wechsle über Abfahrtstafel, Zugdiagramm oder Problembereichen zwischen Serverdaten und Lokale Fassung. Änderungen zeigt die Werte vorher und nachher. Einzelne Änderungen lassen sich zurücknehmen, ein Zurücksetzen für den aktuellen Server erfordert eine Bestätigung. Änderungen bleiben im App-Profil und werden nicht an das Spiel gesendet.",
    ],
    fr: [
      "Un serveur MAGIC compatible fournit la géométrie des voies et les positions observées. Sélectionnez une gare dans le tableau et ouvrez Plan des voies. Choisissez un train sur le plan ou dans la liste pour voir ses détails et ouvrir la fiche si sa ligne est connue.",
      "L’historique conserve jusqu’à 24 heures de positions enregistrées pendant le fonctionnement de l’application. Les lacunes restent visibles. La prévision selon les horaires présente les positions estimées en pointillés. Cliquez sur Maintenant pour revenir au direct.",
      "Basculez entre Données du serveur et Version locale au-dessus du tableau, du graphique ou des problèmes. Modifications affiche les valeurs avant et après. Vous pouvez annuler une modification ou confirmer la réinitialisation pour le serveur actuel. Les modifications restent dans le profil de l’application et ne sont pas envoyées au jeu.",
    ],
    pl: [
      "Zgodny serwer MAGIC udostępnia geometrię torów i obserwowane pozycje pociągów. Wybierz stację na tablicy i otwórz Schemat torów. Wybierz pociąg na schemacie lub liście, by zobaczyć szczegóły i otworzyć kartę znanej linii.",
      "Historia zawiera do 24 godzin pozycji zapisanych podczas pracy aplikacji. Luki pozostają widoczne. Prognoza według rozkładu pokazuje szacowane pozycje przerywanymi znacznikami. Przycisk Teraz przywraca bieżące pozycje.",
      "Przełączaj Dane serwera i Wersję lokalną nad tablicą, wykresem ruchu lub widokiem problemów. Zmiany pokazują wartości przed edycją i po niej. Możesz cofnąć pojedynczą zmianę lub potwierdzić reset dla bieżącego serwera. Zmiany są zapisywane w profilu aplikacji i nie trafiają do gry.",
    ],
    pt: [
      "Um servidor MAGIC compatível fornece a geometria das vias e as posições observadas dos comboios. Selecione uma estação no painel e abra Esquema de vias. Selecione um comboio no esquema ou na lista para ver os detalhes e abrir a ficha se a linha for conhecida.",
      "O histórico contém até 24 horas de posições registadas enquanto a aplicação estava em execução. As lacunas permanecem visíveis. A previsão segundo o horário identifica posições estimadas com marcadores tracejados. Prima Agora para voltar às posições em direto.",
      "Alterne entre Dados do servidor e Versão local acima do painel, gráfico de circulação ou problemas. Alterações apresenta os valores antes e depois. Pode reverter uma alteração ou confirmar a reposição para o servidor atual. As alterações ficam no perfil da aplicação e não são enviadas para o jogo.",
    ],
    cs: [
      "Kompatibilní server MAGIC poskytuje geometrii kolejí a pozorované polohy vlaků. Vyberte stanici na tabuli a otevřete Schéma kolejí. Výběrem vlaku ve schématu nebo seznamu zobrazíte podrobnosti a případně otevřete kartu známé linky.",
      "Historie uchovává až 24 hodin poloh zaznamenaných za běhu aplikace. Mezery zůstávají viditelné. Předpověď podle jízdního řádu ukazuje odhadované polohy přerušovanými značkami. Tlačítko Teď vrátí aktuální polohy.",
      "Nad tabulí, grafikónem nebo přehledem problémů přepínejte mezi Data serveru a Místní verze. Změny ukazují hodnoty před úpravou a po ní. Jednotlivou změnu lze vrátit, zrušení změn aktuálního serveru vyžaduje potvrzení. Změny se ukládají v profilu aplikace a do hry se neposílají.",
    ],
  };
  function addLang(lang, pack) { PACKS[lang] = pack; UI[lang] = pack.ui; }

  // ---------------------------------------------------------------- рисование SVG
  const COL = { r1: "#4D86D9", r2: "#278E81", r3: "#9867C7", r4: "#C96439", r5: "#C75382" };
  const R = (x, y, w, h, cls, extra) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${(extra && extra.rx) || 6}" class="${cls || "p"}"${extra && extra.s ? " " + extra.s : ""}/>`;
  const T = (x, y, s, cls, anchor) => `<text x="${x}" y="${y}" class="${cls || "t"}"${anchor ? ` text-anchor="${anchor}"` : ""}>${esc(s)}</text>`;
  const LN = (x1, y1, x2, y2, cls) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="${cls || "ln"}"/>`;
  const PIN = (x, y, n) => (n > 0 ? `<g class="gd-pin"><circle cx="${x}" cy="${y}" r="10"/><text x="${x}" y="${y + 4}" text-anchor="middle">${n}</text></g>` : "");
  const HL = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" class="hl"/>`;
  const SVG = (h, body, label) =>
    `<svg class="gd-fig" viewBox="0 0 560 ${h}" role="img" aria-label="${esc(label)}">${body}</svg>`;
  // блок поезда на табло: state = '' | conflict | late | early | edited | moved
  const BLK = (x, y, w, color, label, state) => {
    const ring = { conflict: "ring-red", late: "ring-amber", early: "ring-green", moved: "ring-blue" }[state] || "";
    return `<g><rect x="${x}" y="${y}" width="${w}" height="30" rx="6" fill="${color}" class="blk ${ring} ${state === "edited" ? "blk-edited" : ""}"/>` +
      `<text x="${x + 7}" y="${y + 19}" class="blkt">${esc(label)}</text></g>`;
  };

  // ---------------------------------------------------------------- иллюстрации
  // Каждая — функция (L, n): L = выбор по языку tr(ru, en), n = номер шага для метки (0 — без метки).
  const FIG = {
    server(L, n) {
      return SVG(158, [
        R(8, 8, 544, 142, "p"),
        T(24, 30, L("Серверы MTR", "MTR Servers"), "t b"),
        R(24, 40, 512, 28, "p2"), T(36, 59, "http://localhost:8888", "t"), T(520, 59, "▾", "m", "end"),
        R(24, 78, 392, 30, "p2"), T(36, 98, "http://my-mtr-server:8888", "m"),
        R(424, 78, 50, 30, "p2"), T(449, 99, "+", "t b", "middle"),
        R(484, 78, 52, 30, "p2"), T(510, 99, "−", "t b", "middle"),
        HL(20, 74, 460, 38), PIN(474, 76, n),
        `<circle cx="34" cy="132" r="5" fill="var(--green)"/>`, T(46, 136, L("MTR онлайн", "MTR online"), "m"),
      ].join(""), L("Настройки: список серверов", "Settings: server list"));
    },

    search(L, n) {
      return SVG(196, [
        R(8, 8, 544, 180, "p"),
        R(24, 20, 310, 32, "p2"), T(36, 41, "Alp", "t"), `<rect x="62" y="30" width="1.5" height="14" fill="var(--text)"/>`,
        R(344, 20, 34, 32, "p2"), T(361, 43, "☆", "t b", "middle"),
        R(388, 20, 148, 32, "p2"), T(462, 41, L("+ Пробный маршрут", "+ New draft route"), "m", "middle"),
        R(24, 56, 310, 112, "p2"),
        R(26, 60, 306, 30, "p", { s: 'style="fill:var(--accent);opacity:.25"' }), T(40, 80, "Alpha", "t b"),
        T(40, 108, "Alpha Park", "t"), T(40, 134, "Alpine Gate", "t"), T(40, 158, "Alpha Harbour", "t"),
        HL(20, 56, 320, 38), PIN(344, 60, n),
      ].join(""), L("Поиск станции с подсказками", "Station search with suggestions"));
    },

    board(L, n) {
      const x0 = 96, pxh = 74; // 06:00 → x0
      const X = (h) => Math.round(x0 + (h - 6) * pxh);
      let b = R(8, 8, 544, 232, "p");
      for (let h = 6; h <= 12; h += 2) { b += LN(X(h), 34, X(h), 196, "grid") + T(X(h), 28, String(h).padStart(2, "0") + ":00", "m", "middle"); }
      [1, 2, 3].forEach((p, i) => {
        const y = 42 + i * 50;
        b += R(16, y, 62, 38, "p2") + T(47, y + 24, String(p), "t b", "middle");
        b += LN(88, y + 19, 540, y + 19, "grid");
      });
      b += BLK(X(7.1), 46, 64, COL.r1, "R1 07:10", "") + BLK(X(9.4), 46, 64, COL.r2, "R2 09:24", "");
      b += BLK(X(7.3), 96, 64, COL.r1, "R1 07:33", "conflict") + BLK(X(7.3) + 70, 96, 64, COL.r3, "L3 07:41", "conflict");
      b += BLK(X(10.3), 96, 64, COL.r2, "R2 10:18", "");
      b += BLK(X(8.4), 146, 62, COL.r3, "L3 08:24", "late") + BLK(X(10.6), 146, 66, COL.r1, "R1 10:36", "edited");
      b += LN(X(8), 34, X(8), 196, "now") + `<rect x="${X(8) - 22}" y="196" width="44" height="14" rx="4" fill="var(--accent)"/>` + T(X(8), 207, L("сейчас", "now"), "accent-text", "middle");
      // легенда
      const lg = [["ring-red", L("конфликт", "conflict")], ["ring-amber", L("опаздывает", "late")], ["ring-green", L("раньше", "early")], ["ring-blue", L("платф. изменена", "platform moved")], ["blk-edited", L("сдвинут вручную", "edited by hand")]];
      let lx = 20;
      lg.forEach(([c, s]) => { b += `<rect x="${lx}" y="220" width="14" height="10" rx="3" fill="${COL.r1}" class="blk ${c}"/>` + T(lx + 20, 229, s, "m"); lx += 24 + s.length * 6.2 + 14; });
      b += PIN(X(7.3) + 67, 96, n ? n : 0);
      return SVG(248, b, L("Табло станции Alpha", "Board of station Alpha"));
    },

    legend(L) {
      const items = [
        ["ring-red", L("Красная рамка", "Red ring"), L("конфликт: слишком близко к другому поезду", "conflict: too close to another train")],
        ["ring-amber", L("Янтарная", "Amber"), L("поезд опаздывает", "the train is late")],
        ["ring-green", L("Мятная", "Mint"), L("приходит раньше графика", "arrives ahead of schedule")],
        ["ring-blue", L("Синяя", "Blue"), L("платформа изменена вручную", "platform changed by hand")],
        ["blk-edited", L("Жёлтый пунктир", "Yellow dashes"), L("время сдвинули вы", "you moved the time")],
      ];
      let b = R(8, 8, 544, 164, "p");
      items.forEach(([c, a, d], i) => {
        const y = 26 + i * 30;
        b += `<rect x="24" y="${y}" width="64" height="20" rx="5" fill="${COL.r1}" class="blk ${c}"/>` + T(104, y + 14, a, "t b") + T(214, y + 14, d, "t");
      });
      return SVG(180, b, L("Что означают рамки", "What the rings mean"));
    },

    drag(L, n) {
      const x0 = 120, pxh = 80, X = (h) => Math.round(x0 + (h - 6) * pxh);
      let b = R(8, 8, 544, 188, "p");
      for (let h = 6; h <= 10; h += 2) b += LN(X(h), 30, X(h), 128, "grid") + T(X(h), 24, String(h).padStart(2, "0") + ":00", "m", "middle");
      [1, 2].forEach((p, i) => { const y = 36 + i * 46; b += R(16, y, 52, 36, "p2") + T(42, y + 23, String(p), "t b", "middle") + LN(76, y + 18, 540, y + 18, "grid"); });
      b += `<rect x="${X(7.2)}" y="39" width="66" height="30" rx="6" fill="${COL.r1}" opacity=".3" stroke="${COL.r1}" stroke-dasharray="3 3"/>`;
      b += `<path d="M${X(7.2) + 70} 54 H${X(7.2) + 108}" class="arrow"/><path d="M${X(7.2) + 104} 49 l8 5 -8 5" class="arrow"/>`;
      b += BLK(X(7.2) + 118, 39, 66, COL.r1, "R1 07:20", "edited");
      b += `<rect x="${X(7.2) + 118}" y="12" width="66" height="20" rx="6" fill="var(--accent)"/>` + T(X(7.2) + 151, 26, "+4 " + L("мин", "min"), "nowt", "middle");
      b += BLK(X(8.5) + 118, 85, 66, COL.r1, "R1 08:30", "edited");
      b += `<path d="M${X(7.2) + 151} 70 V80 H${X(8.5) + 151} V85" class="chain"/>`;
      b += T(20, 134, L("↳ рейс обратного направления (цепочка оборота) двигается вместе", "↳ the reverse-direction trip (turnaround chain) moves along"), "m");
      // клавиши
      const keys = [["Shift", L("все рейсы", "all trips")], ["Alt ↕", L("платформа", "platform")], ["Ctrl+Z", L("отмена", "undo")], [L("Ctrl+клик", "Ctrl+click"), L("цепочка", "chain")]];
      keys.forEach(([k, s], i) => {
        const x = 20 + i * 134, wk = 14 + k.length * 6.6;
        b += R(x, 150, wk, 22, "p2", { rx: 5 }) + T(x + wk / 2, 165, k, "t b", "middle") + T(x + wk + 6, 165, s, "m");
      });
      b += PIN(X(7.2) - 6, 39, n);
      return SVG(204, b, L("Перетаскивание блока поезда", "Dragging a train block"));
    },

    ctx(L, n) {
      let b = R(8, 8, 544, 196, "p");
      b += BLK(40, 30, 70, COL.r3, "L3 07:41", "conflict");
      b += R(120, 40, 300, 154, "p2", { rx: 8 });
      b += T(134, 62, L("Найден конфликт — предложение:", "Conflict found — suggestion:"), "t b");
      b += T(134, 84, L("Сдвинуть L3 на 4 мин", "Shift L3 by 4 min"), "t");
      b += R(334, 70, 76, 22, "p", { rx: 5, s: 'style="fill:var(--accent);stroke:none"' }) + T(372, 85, L("Применить", "Apply"), "nowt", "middle");
      b += LN(124, 100, 416, 100, "grid");
      b += T(134, 122, L("Подсветить цепочку оборота", "Highlight turnaround chain"), "t");
      b += T(134, 148, L("↩ Сбросить правки маршрута", "↩ Reset route edits"), "t");
      b += T(134, 174, L("Открыть карточку маршрута", "Open route card"), "t");
      b += PIN(412, 70, n);
      return SVG(212, b, L("Контекстное меню блока", "Context menu of a block"));
    },

    slider(L, n) {
      let b = R(8, 8, 544, 172, "p");
      b += T(24, 32, L("Мин. интервал для конфликта", "Min. interval for a conflict"), "t b") + T(250, 32, L("3 мин", "3 min"), "t b", "end");
      b += R(24, 48, 250, 6, "p2", { rx: 3 }) + R(24, 48, 150, 6, "p", { rx: 3, s: 'style="fill:var(--accent);stroke:none"' });
      b += `<circle cx="174" cy="51" r="9" fill="var(--accent)"/>` + T(24, 74, "0", "m") + T(274, 74, "5", "m", "end");
      b += T(24, 122, L("Платформы", "Platforms"), "t b");
      [["☑", "1"], ["☑", "2"], ["☐", "3"]].forEach(([c, s], i) => { b += T(24 + i * 56, 146, c + " " + s, "t"); });
      b += T(310, 32, L("Маршруты", "Routes"), "t b");
      [[COL.r1, "R1"], [COL.r2, "R2"], [COL.r3, "L3"]].forEach(([c, s], i) => { b += `<circle cx="322" cy="${52 + i * 26}" r="6" fill="${c}"/>` + T(336, 56 + i * 26, "☑ " + s, "t"); });
      b += HL(18, 18, 266, 66) + PIN(278, 20, n);
      return SVG(188, b, L("Фильтры в боковой панели", "Sidebar filters"));
    },

    graph(L, n) {
      const ys = { Alpha: 46, Birch: 106, Cedar: 168, Delta: 224 };
      let b = R(8, 8, 544, 262, "p");
      Object.entries(ys).forEach(([s, y]) => { b += T(20, y + 4, s, "t b") + LN(84, y, 540, y, "grid"); });
      for (let i = 0; i < 5; i++) b += LN(110 + i * 100, 36, 110 + i * 100, 234, "grid") + T(110 + i * 100, 254, String(6 + i * 2).padStart(2, "0") + ":00", "m", "middle");
      const path = (c, pts, w) => `<polyline points="${pts}" fill="none" stroke="${c}" stroke-width="${w || 2.4}" stroke-linejoin="round" stroke-linecap="round"/>`;
      b += path(COL.r1, "110,46 140,46 180,106 190,106 226,168 236,168 262,224");
      b += path(COL.r1, "290,46 320,46 360,106 370,106 406,168 416,168 442,224");
      b += path(COL.r3, "170,46 180,46 236,224");
      b += path(COL.r2, "150,224 190,168 202,168 256,106 266,106 306,46");
      b += path(COL.r2, "320,224 360,168 372,168 426,106 436,106 476,46");
      b += `<path d="M210 130l10 10-10 10-10-10Z" fill="var(--amber)"/>` + T(210, 144, "!", "accent-text", "middle");
      b += R(226, 118, 240, 44, "p2", { rx: 6 }) + T(236, 136, L("Обгон: L3 догоняет R1", "Overtake: L3 catches up with R1"), "t b") + T(236, 153, L("Совет: сдвиньте R1 на 3 мин раньше", "Tip: move R1 3 min earlier"), "m");
      b += PIN(210, 118, n);
      const filters = R(8, 8, 88, 262, "p") +
        T(16, 29, L("Фильтры", "Filters"), "t b") +
        T(16, 169, L("Маршруты", "Routes"), "m") +
        [[COL.r1, "R1"], [COL.r2, "R2"], [COL.r3, "L3"]].map(([color, line], i) => {
          const y = 178 + i * 27;
          return R(15, y, 74, 22, "p2") +
            `<path d="M22 ${y + 11}h12" stroke="${color}" stroke-width="3"/>` + T(42, y + 15, line, "t");
        }).join("");
      return SVG(278, filters + `<g transform="translate(95 0) scale(.83 1)">${b}</g>`,
        L("График движения Alpha — Delta", "Train graph Alpha — Delta"));
    },

    routecard(L, n) {
      const cols = ["07:10", "07:40", "08:10", "08:40"];
      const rows = ["Alpha", "Birch", "Cedar", "Delta"];
      let b = R(8, 8, 544, 262, "p");
      b += `<polygon points="40,22 78,22 70,48 32,48" fill="${COL.r1}"/>`;
      b += T(54, 40, "R1", "nowt") + T(122, 40, "Alpha → Delta", "t b") + T(500, 40, "☆", "t b", "middle");
      b += R(24, 58, 512, 20, "p2", { rx: 4 });
      ["⇄ " + L("Обратный", "Reverse"), L("График", "Graph"), L("Пробный на основе", "Draft from this"), L("Сбросить правки", "Reset edits")].forEach((s, i) => { b += T(32 + i * 126, 72, s, "m"); });
      b += R(24, 90, 512, 148, "p2");
      rows.forEach((s, ri) => {
        const y = 108 + ri * 32;
        b += T(34, y + 16, s, "t b") + LN(24, y + 26, 536, y + 26, "grid");
        cols.forEach((c, ci) => {
          const x = 150 + ci * 96;
          const [h, m] = c.split(":").map(Number); const t = h * 60 + m + ri * 11;
          const txt = String(Math.floor(t / 60)).padStart(2, "0") + ":" + String(t % 60).padStart(2, "0");
          if (ri === 1 && ci === 1) b += R(x - 8, y + 2, 78, 24, "p", { rx: 4, s: 'style="fill:rgba(245,158,11,.18);stroke:var(--amber)"' }) + T(x, y + 19, txt + " !", "t");
          else if (ri === 2 && ci === 2) b += R(x - 8, y + 2, 78, 24, "p", { rx: 4, s: 'style="fill:none;stroke:var(--amber);stroke-dasharray:4 3"' }) + T(x, y + 19, txt, "t");
          else if (ri === 3 && ci === 3) b += T(x, y + 19, txt, "t") + T(x + 42, y + 19, "(+2)", "late");
          else b += T(x, y + 19, txt, "t");
        });
      });
      b += T(24, 256, L("«!» — конфликт · пунктир — ручная правка · (+2) — живое опоздание, мин", "“!” conflict · dashes — manual edit · (+2) — live delay, min"), "m");
      b += PIN(540, 24, n);
      return SVG(278, b, L("Карточка маршрута", "Route card"));
    },

    draft(L, n) {
      let b = R(8, 8, 544, 232, "p");
      b += T(24, 32, L("+ Создать пробный маршрут", "+ New draft route"), "t b");
      const f = [[L("Название", "Name"), "Test line"], [L("Номер", "Number"), "T1"], [L("Цвет", "Color"), ""], [L("Тип", "Type"), "train_normal ▾"], [L("Отправление", "Departure"), "06:00"], [L("Интервал", "Interval"), "02:00:00"]];
      f.forEach(([k, v], i) => {
        const y = 44 + i * 30;
        b += T(24, y + 18, k, "m") + R(120, y, 150, 24, "p2", { rx: 5 });
        b += k === L("Цвет", "Color") ? `<rect x="126" y="${y + 4}" width="30" height="16" rx="3" fill="${COL.r4}"/>` : T(128, y + 17, v, "t");
      });
      b += HL(16, 164, 262, 32) + PIN(272, 166, n);
      b += T(310, 56, L("Остановки", "Stops"), "t b");
      ["Alpha", "Birch", "Delta"].forEach((s, i) => { b += R(310, 66 + i * 32, 226, 26, "p2", { rx: 5 }) + T(322, 83 + i * 32, (i + 1) + ". " + s, "t") + T(524, 83 + i * 32, "×", "m", "end"); });
      b += R(310, 164, 226, 26, "p2", { rx: 5 }) + T(322, 181, L("Добавить станцию…", "Add a station…"), "m");
      b += R(310, 202, 100, 28, "p", { rx: 6, s: 'style="fill:var(--accent);stroke:none"' }) + T(360, 220, L("Сохранить", "Save"), "nowt", "middle");
      b += R(418, 202, 80, 28, "p2", { rx: 6 }) + T(458, 220, L("Отмена", "Cancel"), "t", "middle");
      return SVG(248, b, L("Форма пробного маршрута", "Draft route form"));
    },

    problems(L, n) {
      let b = R(8, 8, 544, 232, "p");
      b += R(24, 20, 200, 26, "p2", { rx: 13 }) + R(24, 20, 100, 26, "p", { rx: 13, s: 'style="fill:var(--accent);stroke:none"' });
      b += T(74, 37, L("Вся сеть", "Whole network"), "nowt", "middle") + T(174, 37, L("Избранное", "Favorites"), "t", "middle");
      const cols = [
        [L("Конфликты по станциям", "Conflicts by station"), [["Cedar", "5"], ["Alpha", "3"], ["Elm Park", "2"]]],
        [L("Опаздывают сейчас", "Delayed now"), [["R1 / R2", "+6"], ["L3", "+4"], ["T1", "+2"]]],
        [L("Наибольшее среднее опоздание", "Largest average delay"), [["L3", "3.5"], ["R2 / R1", "2.1"], ["T1", "1.4"]]],
      ];
      cols.forEach(([h, rows], ci) => {
        const x = 24 + ci * 176;
        b += T(x, 70, h.length > 24 ? h.slice(0, 23) + "…" : h, "t b");
        rows.forEach(([a, v], ri) => {
          const y = 80 + ri * 38;
          b += R(x, y, 164, 32, "p2", { rx: 6 }) + T(x + 10, y + 21, a, "t") + T(x + 154, y + 21, v, ci === 0 ? "bad" : "late", "end");
        });
      });
      b += R(24, 198, 164, 28, "p", { rx: 6, s: 'style="fill:var(--accent);stroke:none"' }) + T(106, 216, L("Устранить сдвигом", "Fix by shifting"), "accent-text", "middle");
      b += PIN(196, 200, n);
      return SVG(248, b, L("Вкладка «Задержки и проблемы»", "The “Delays and issues” tab"));
    },

    fav(L, n) {
      let b = R(8, 8, 544, 152, "p");
      b += R(18, 18, 116, 132, "p2") + T(28, 40, L("Избранное", "Favorites"), "t b");
      b += T(28, 67, "★ Alpha", "t") + T(112, 67, "×", "m") + T(28, 92, "★ R1 / R2", "t") + T(112, 92, "×", "m");
      b += T(154, 40, L("Станции и маршруты", "Stations and routes"), "t b");
      [["★", "Alpha"], ["☆", "Birch"], ["☆", "Cedar"]].forEach(([star, name], i) => {
        const y = 50 + i * 31;
        b += R(152, y, 378, 27, "p2") + T(166, y + 19, star, i ? "t" : "amberi") + T(193, y + 19, name, "t");
      });
      b += HL(153, 49, 31, 31) + PIN(152, 49, n);
      return SVG(168, b, L("Избранное", "Favorites"));
    },

    notif(L, n) {
      const sw = (x, y, on) => `<rect x="${x}" y="${y}" width="36" height="20" rx="10" fill="${on ? "var(--green)" : "var(--border)"}"/><circle cx="${on ? x + 26 : x + 10}" cy="${y + 10}" r="8" fill="#fff"/>`;
      let b = R(8, 8, 544, 222, "p") + T(24, 32, L("Уведомления", "Notifications"), "t b");
      [[L("Запускать в фоне", "Start in the background"), 0], [L("О новых конфликтах платформ", "New platform conflicts"), 1], [L("О новых опозданиях", "New delays"), 1]].forEach(([s, on], i) => { b += sw(24, 46 + i * 34, on) + T(70, 61 + i * 34, s, "t"); });
      b += T(24, 164, L("Порог опоздания", "Delay threshold"), "m") + R(160, 148, 70, 24, "p2", { rx: 5 }) + T(172, 165, "5 ▾", "t") + T(238, 165, L("мин", "min"), "m");
      b += sw(24, 184, 0) + T(70, 199, L("Только по избранному", "Favorites only"), "t");
      b += PIN(16, 56, n);
      return SVG(238, b, L("Настройки уведомлений", "Notification settings"));
    },

    editor(L, n) {
      let b = R(8, 8, 544, 292, "p");
      ["T", "▢", "○", "△", "/", "▣"].forEach((s, i) => { b += R(20 + i * 34, 18, 28, 24, "p2", { rx: 5 }) + T(34 + i * 34, 35, s, "t", "middle"); });
      b += T(240, 35, L("Вставка · Объект · Текст", "Insert · Object · Text"), "m");
      b += `<rect x="130" y="54" width="300" height="190" rx="3" fill="#fff" stroke="var(--border)"/>`;
      b += `<text x="146" y="82" style="fill:#111;font:700 18px system-ui">Alpha</text>`;
      b += `<text x="146" y="100" style="fill:#666;font:11px system-ui">${esc(L("Отправление", "Departures"))}</text>`;
      [["06:10", "R1", "Delta", "1"], ["06:25", "R2", "Birch", "2"], ["06:40", "R1", "Delta", "1"], ["06:55", "L3", "Cedar", "3"], ["07:10", "R1", "Delta", "1"], ["07:25", "R2", "Birch", "2"], ["07:40", "R1", "Delta", "1"]].forEach(([a, l, d, p], i) => {
        const y = 120 + i * 17;
        b += `<rect x="146" y="${y - 10}" width="9" height="9" fill="${l === "R1" ? COL.r1 : l === "R2" ? COL.r2 : COL.r3}"/>`;
        b += `<text x="162" y="${y - 2}" style="fill:#111;font:11px system-ui">${a}</text><text x="206" y="${y - 2}" style="fill:#111;font:11px system-ui">${l}</text><text x="244" y="${y - 2}" style="fill:#111;font:11px system-ui">${d}</text><text x="410" y="${y - 2}" style="fill:#111;font:11px system-ui">${p}</text>`;
      });
      b += R(20, 258, 160, 28, "p2", { rx: 6 }) + T(30, 277, "Alpha ▾", "t");
      b += R(190, 258, 190, 28, "p", { rx: 6, s: 'style="fill:var(--accent);stroke:none"' }) + T(285, 277, L("Вставить расписание станции", "Insert station schedule"), "accent-text", "middle");
      b += R(390, 258, 100, 28, "p2", { rx: 6 }) + T(440, 277, "PNG", "t b", "middle");
      b += PIN(380, 258, n);
      return SVG(308, b, L("Редактор: бумажное расписание станции", "Editor: printable station timetable"));
    },

    scheme(L, n) {
      let b = R(8, 8, 544, 304, "p");
      ["V", "L", "S", "T", "▢", "A"].forEach((s, i) => { b += R(18, 52 + i * 34, 30, 28, "p2", { rx: 5 }) + T(33, 71 + i * 34, s, "t b", "middle"); });
      b += R(18, 18, 168, 26, "p", { rx: 6, s: 'style="fill:var(--accent);stroke:none"' }) + T(102, 36, L("Построить из MTR", "Build from MTR"), "accent-text", "middle");
      b += R(194, 18, 120, 26, "p2", { rx: 6 }) + T(254, 36, L("Экспорт PNG", "Export PNG"), "t", "middle");
      b += R(320, 18, 110, 26, "p2", { rx: 6 }) + T(375, 36, L("Поделиться", "Share"), "t", "middle");
      const pl = (c, pts) => `<polyline points="${pts}" fill="none" stroke="${c}" stroke-width="9" stroke-linejoin="round" stroke-linecap="round"/>`;
      b += pl(COL.r1, "90,130 200,130 250,180 400,180");
      b += pl(COL.r4, "250,96 250,180 250,280");
      b += pl(COL.r2, "170,260 250,180 320,110 420,110");
      const st = (x, y, name, dx, dy, tr) => (tr ? `<rect x="${x - 7}" y="${y - 14}" width="14" height="28" rx="7" fill="#fff" stroke="#222" stroke-width="2"/>` : `<circle cx="${x}" cy="${y}" r="7" fill="#fff" stroke="#222" stroke-width="2"/>`) + `<text x="${x + dx}" y="${y + dy}" class="map-l">${name}</text>`;
      b += st(90, 130, "Alpha", -8, -14) + st(200, 130, "Birch", -14, -16) + st(250, 180, "Cedar", 14, 4, 1) + st(400, 180, "Delta", -14, 24) + st(250, 96, "Elm", 12, 4) + st(250, 280, "Fern", 12, 4) + st(170, 260, "Grove", -4, 22) + st(320, 110, "Hill", -10, -14) + st(420, 110, "Lake", -16, -14);
      [[COL.r1, 90, 130, "1"], [COL.r4, 250, 82, "2"], [COL.r2, 170, 260, "3"]].forEach(([c, x, y, s]) => { b += `<rect x="${x - 26}" y="${y - 30}" width="20" height="16" rx="4" fill="${c}"/>` + T(x - 16, y - 18, s, "nowt", "middle"); });
      b += R(458, 54, 86, 250, "p2", { rx: 6 }) + T(468, 74, L("Свойства", "Properties"), "m") + LN(468, 84, 534, 84, "grid") + T(468, 104, "→", "t b");
      [[COL.r1, "R1", "↓"], [COL.r2, "R2", "↑"]].forEach(([color, line, move], i) => {
        const y = 112 + i * 26;
        b += `<path d="M468 ${y + 10}h12" stroke="${color}" stroke-width="3"/>` +
          T(484, y + 14, line, "m") + R(518, y, 20, 20, "p") + T(528, y + 14, move, "t", "middle");
      });
      b += PIN(176, 18, n);
      return SVG(320, b, L("Схема сети (выдуманная)", "Network map (made-up)"));
    },

    share(L, n) {
      let b = R(8, 8, 544, 188, "p") + T(24, 32, L("Поделиться схемой", "Share the map"), "t b");
      b += T(24, 60, L("HTML-файл", "HTML file"), "t b") + T(24, 78, L("Один файл: открывается где угодно, даже без интернета.", "One file: opens anywhere, even offline."), "m");
      b += R(24, 88, 200, 28, "p", { rx: 6, s: 'style="fill:var(--accent);stroke:none"' }) + T(124, 107, L("Сохранить HTML-файл", "Save HTML file"), "nowt", "middle");
      b += T(24, 142, L("В браузере", "In a browser"), "t b") + T(24, 160, L("Пока приложение запущено, вкладка обновляется сама.", "While the app runs, the tab refreshes itself."), "m");
      b += R(24, 166, 200, 24, "p2", { rx: 6 }) + T(124, 183, L("Открыть в браузере", "Open in browser"), "t", "middle");
      b += PIN(232, 90, n);
      return SVG(204, b, L("Окно «Поделиться»", "The Share dialog"));
    },

    markers(L, n) {
      let b = R(8, 8, 544, 116, "p") + T(24, 30, L("Метки маршрутов", "Route markers"), "t b");
      const mk = (x, shape) => {
        const c = COL.r1;
        let g = "";
        if (shape === "circle") g = `<circle cx="${x + 20}" cy="64" r="17" fill="${c}"/>`;
        if (shape === "parallelogram") g = `<polygon points="${x + 8},47 ${x + 42},47 ${x + 32},81 ${x - 2},81" fill="${c}"/>`;
        if (shape === "capsule") g = `<rect x="${x - 2}" y="49" width="44" height="30" rx="15" fill="${c}"/>`;
        if (shape === "square") g = `<rect x="${x + 4}" y="47" width="34" height="34" rx="5" fill="${c}"/>`;
        if (shape === "diamond") g = `<polygon points="${x + 20},43 ${x + 40},64 ${x + 20},85 ${x},64" fill="${c}"/>`;
        if (shape === "hexagon") g = `<polygon points="${x + 8},47 ${x + 32},47 ${x + 42},64 ${x + 32},81 ${x + 8},81 ${x - 2},64" fill="${c}"/>`;
        return g + `<text x="${x + 20}" y="69" class="nowt" text-anchor="middle">12</text>`;
      };
      ["circle", "parallelogram", "capsule", "square", "diamond", "hexagon"].forEach((s, i) => { b += mk(30 + i * 88, s); });
      b += T(24, 112, L("Форма и содержимое меток задаются отдельно для каждого типа маршрута", "Shape and content are set separately for each route type"), "m");
      b += PIN(540, 24, n);
      return SVG(132, b, L("Формы меток маршрутов", "Route marker shapes"));
    },

    settings(L, n) {
      const cards = [[L("Язык", "Language"), "RU ▾"], [L("Серверы MTR", "MTR Servers"), "localhost:8888"], [L("Часовой пояс", "Time zone"), "UTC+3 ▾"], [L("Уведомления", "Notifications"), "☑ ☑ ☐"], [L("Метки маршрутов", "Route markers"), "● ▰ ▮"], [L("Интерфейс", "Interface"), L("☐ новый вид", "☐ new look")], [L("Обновления", "Updates"), L("☐ бета-версии", "☐ beta builds")], [L("Диагностика", "Diagnostics"), L("отчёт для багрепорта", "bug-report file")]];
      let b = R(8, 8, 544, 188, "p");
      cards.forEach(([h, v], i) => {
        const x = 20 + (i % 4) * 133, y = 20 + Math.floor(i / 4) * 84;
        b += R(x, y, 124, 74, "p2", { rx: 8 }) + T(x + 10, y + 22, h.length > 15 ? h.slice(0, 14) + "…" : h, "t b") + T(x + 10, y + 50, v, "m");
      });
      b += PIN(540, 24, n);
      return SVG(204, b, L("Вкладка «Настройки»", "The Settings tab"));
    },

    keys(L) {
      const use = [["Ctrl + ⟳", L("масштаб табло и графика", "zoom the board and graph")], ["Shift + ↔", L("сдвиг всех рейсов маршрута", "shift all trips of a route")], ["Alt + ↕", L("другая платформа", "other platform")], ["Ctrl + ↖", L("подсветить цепочку оборота", "highlight turnaround chain")], ["Esc", L("снять подсветку / выделение", "clear highlight / selection")], ["Ctrl+Z / Ctrl+Y", L("отменить / вернуть", "undo / redo")]];
      let b = R(8, 8, 544, 18 + use.length * 30, "p");
      use.forEach(([k, s], i) => { const y = 20 + i * 30; b += R(20, y, 150, 22, "p2", { rx: 5 }) + T(95, y + 16, k, "t b", "middle") + T(184, y + 16, s, "t"); });
      return SVG(34 + use.length * 30, b, L("Горячие клавиши", "Hotkeys"));
    },
  };

  // ---------------------------------------------------------------- содержание
  // S(ru, en, fig, note)  note = {k:'tip'|'warn', ru, en}
  const S = (ru, en, fig, note) => ({ ru, en, fig, note });
  const tip = (ru, en) => ({ k: "tip", ru, en });
  const warn = (ru, en) => ({ k: "warn", ru, en });

  const GUIDES = [
    {
      id: "magic", icon: "✦", level: 0, min: 3,
      title: { ru: "MAGIC MTR: карта, прибытия и привязка аккаунта", en: "MAGIC MTR: map, arrivals and account linking" },
      lead: {
        ru: "Обычный MTR даёт расписание станций, график движения и данные для обоих редакторов. MAGIC добавляет географическую карту, суточное табло и сведения о депо и составах.",
        en: "Ordinary MTR provides station schedules, the train graph and data for both editors. MAGIC adds a geographic map, a 24-hour board and depot and train data.",
      },
      steps: [
        S("Выберите нужный MTR-сервер. В разделе <b>Настройки → MAGIC MTR</b> проверьте адрес панели MAGIC. По умолчанию используется порт <code>8088</code> на том же хосте. Если у панели другой адрес, нажмите «Указать адрес MAGIC» и введите адрес, который дал администратор.",
          "Select your MTR server. In <b>Settings → MAGIC MTR</b>, check the MAGIC dashboard address. By default it uses port <code>8088</code> on the same host. If the dashboard uses a different address, choose “Set MAGIC address” and enter the address from your administrator."),
        S("Откройте <b>Географическую карту</b>. Если нужна отдельная вкладка, нажмите «Открыть в браузере». Под обычными прибытиями есть блок <b>Следующие 24 часа</b>, а в карточке маршрута — данные о депо и составах, если сервер их предоставляет. При потере связи сохранённые данные отмечаются временем последнего обновления.",
          "Open the <b>Geographic map</b>. If the map requires a separate tab, select “Open in browser”. Below the regular station arrivals, look for <b>Next 24 hours</b>. Route cards show depot and train details when available. After a connection failure, cached data shows its last update time."),
        S("Публичные данные доступны без входа. Чтобы связать приложение с игровым аккаунтом, выполните <code>/magic auth</code> на выбранном сервере и введите одноразовый код в <b>Настройки → MAGIC MTR</b>. Здесь отображается право редактирования карты и доступна отвязка. Управление поездами запланировано отдельно.",
          "Public data is available without signing in. To link your Minecraft account, run <code>/magic auth</code> on the selected server and enter the one-time code in <b>Settings → MAGIC MTR</b>. This panel shows map-editing permission and lets you unlink. Train controls are planned separately."),
      ],
    },
    {
      id: "start", icon: "🚀", level: 0, min: 3, hot: true,
      title: { ru: "Быстрый старт: подключиться и открыть первое расписание", en: "Quick start: connect and open your first timetable" },
      lead: {
        ru: "Нужен сервер Minecraft с модом Minecraft Transit Railway и включённой веб-картой. Приложение ничего не меняет в игре — оно только читает данные и показывает их удобнее.",
        en: "You need a Minecraft server with the Minecraft Transit Railway mod and its web map enabled. The app never changes anything in the game — it only reads data and shows it in a handier way.",
      },
      steps: [
        S("Узнайте адрес веб-карты вашего MTR-сервера. Если сервер запущен на вашем компьютере, нужный адрес уже есть в списке: <code>http://localhost:8888</code>. Для чужого сервера спросите адрес карты у администратора — он выглядит как <code>http://адрес:порт</code>.",
          "Find the web-map address of your MTR server. If the server runs on your own computer, the address is already in the list: <code>http://localhost:8888</code>. For someone else’s server ask the admin for the map address — it looks like <code>http://address:port</code>."),
        S("Откройте вкладку <b>Настройки</b> → блок <b>Серверы MTR</b>. Впишите адрес в поле и нажмите <b>+</b>, затем выберите сервер в выпадающем списке выше.",
          "Open the <b>Settings</b> tab → <b>MTR Servers</b> block. Type the address into the field, press <b>+</b>, then pick the server in the drop-down above.", "server",
          tip("Адрес localhost:8888 есть всегда и не удаляется. Кнопка <b>−</b> убирает выбранный адрес из списка.", "The localhost:8888 address is always there and can’t be removed. The <b>−</b> button deletes the selected address from the list.")),
        S("Подождите несколько секунд. Когда в строке состояния появится <b>MTR онлайн</b>, станции и маршруты загружены; дальше приложение само обновляет данные.",
          "Wait a few seconds. When the status line shows <b>MTR online</b>, stations and routes are loaded; after that the app refreshes the data on its own.", null,
          warn("Если вместо этого написано «Нет связи с MTR» — загляните в инструкцию «Если что-то не работает».", "If it says “No connection to MTR” instead, see the guide “If something doesn’t work”.")),
        S("Откройте раздел <b>Табло станции</b> и начните вводить название станции. Выберите её мышью или клавишами ↑ / ↓ и нажмите Enter.",
          "Open <b>Station board</b> in the sidebar and start typing a station name. Pick a suggestion with the mouse, or use ↑ / ↓ and press Enter.", "search"),
        S("Готово — под полем появилось табло станции. Как его читать, рассказано в следующей инструкции.",
          "Done — the station board appears below the field. How to read it is covered in the next guide."),
      ],
    },
    {
      id: "board", icon: "🚉", level: 0, min: 4, hot: true,
      title: { ru: "Как читать табло станции", en: "Reading the station board" },
      lead: {
        ru: "Табло показывает все поезда, приходящие на станцию за сутки, разложенные по платформам.",
        en: "The board shows every train that arrives at the station during a day, sorted by platform.",
      },
      steps: [
        S("Выберите станцию в поле поиска. Звёздочка ☆ рядом добавит её в избранное.", "Pick a station in the search field. The ☆ next to it adds it to favorites."),
        S("<b>Строка</b> — платформа, <b>по горизонтали</b> — время суток от 00:00 до 24:00 (в вашем часовом поясе). <b>Блок</b> — один поезд: цвет маршрута, номер и время прибытия. Метка «сейчас» показывает текущий момент.",
          "A <b>row</b> is a platform, the <b>horizontal axis</b> is the time of day from 00:00 to 24:00 (in your time zone). A <b>block</b> is one train: route colour, number and arrival time. The “now” mark shows the current moment.", "board"),
        S("Рамка вокруг блока рассказывает о состоянии рейса:", "The ring around a block tells the state of the trip:", "legend"),
        S("Наведите курсор на блок — появится подсказка (маршрут, время, отклонение, конфликты). Клик по блоку открывает карточку рейса, клик по названию маршрута — карточку маршрута.",
          "Hover a block to see a tooltip (route, time, deviation, conflicts). A click on a block opens the trip card, a click on the route name opens the route card."),
        S("В боковой панели слева — фильтры по платформам, маршрутам и типам поездов. Масштаб меняют кнопки <b>+</b>/<b>−</b> или <code>Ctrl</code> + колесо мыши над табло. «Сбросить фильтры» возвращает всё как было.",
          "The left sidebar has filters for platforms, routes and train types. Zoom with the <b>+</b>/<b>−</b> buttons or <code>Ctrl</code> + mouse wheel over the board. “Reset filters” brings everything back."),
        S("Блок «Ближайшие прибытия» перечисляет ближайшие поезда и обновляется сам. Зелёная точка у поля поиска — признак живого автообновления.",
          "The “Upcoming arrivals” block lists the nearest trains and refreshes itself. The green dot by the search field means live auto-refresh is on.", null,
          tip("«+2» рядом со временем — живое опоздание от сервера: на сколько минут поезд отстаёт от расписания.", "“+2” next to a time is a live delay reported by the server: how many minutes the train is behind schedule.")),
      ],
    },
    {
      id: "edit", icon: "🖱️", level: 1, min: 5,
      title: { ru: "Сдвинуть рейс вручную (перетаскиванием)", en: "Move a trip by hand (drag and drop)" },
      lead: {
        ru: "Если поезда мешают друг другу, рейс можно подвинуть мышкой и сразу увидеть результат. Правки живут только в приложении — игра не меняется. Перенести результат в игру помогает формула расписания (см. «Маршруты и карточка маршрута»).",
        en: "If trains get in each other’s way you can drag a trip and instantly see the result. Edits live only inside the app — the game is not changed. The schedule formula (see “Routes and the route card”) helps to carry the result into the game.",
      },
      steps: [
        S("Зажмите блок поезда левой кнопкой мыши и потяните влево или вправо. Время меняется, а блок становится жёлтым и пунктирным — это значит «правлено вручную». Во время перетаскивания видно сдвиг в минутах.",
          "Press the train block with the left mouse button and drag it left or right. The time changes and the block turns yellow and dashed, meaning “edited by hand”. While dragging you see the shift in minutes.", "drag"),
        S("Оборот учитывается сам. Поезд, приехавший на конечную, уезжает обратно — это одна «цепочка оборота». При сдвиге вся связанная цепочка рейсов двигается вместе, иначе расписание «разъедется». Чтобы увидеть цепочку, сделайте <code>Ctrl</code>+клик по блоку; <code>Esc</code> убирает подсветку.",
          "The turnaround is handled for you. A train that reaches the terminus goes back — that is one “turnaround chain”. When you shift a trip, the whole linked chain moves with it, otherwise the timetable would drift apart. To see the chain use <code>Ctrl</code>+click on a block; <code>Esc</code> clears the highlight."),
        S("<code>Shift</code> + перетаскивание сдвигает <b>все</b> рейсы маршрута сразу (вместе с обратным направлением).",
          "<code>Shift</code> + drag shifts <b>all</b> trips of the route at once (the reverse direction too)."),
        S("<code>Alt</code> + перетаскивание вверх или вниз переносит поезд на другую платформу.",
          "<code>Alt</code> + dragging up or down moves the train to another platform."),
        S("Передумали? <code>Ctrl+Z</code> — отменить, <code>Ctrl+Y</code> — вернуть. Кнопка «Сбросить ручные правки» в боковой панели убирает все сдвиги, а «Сбросить правки этого маршрута» в карточке — только у одного маршрута.",
          "Changed your mind? <code>Ctrl+Z</code> undoes, <code>Ctrl+Y</code> redoes. The “Reset manual edits” sidebar button removes every shift, and “Reset edits of this route” in the route card clears only that route."),
        S("Правый клик по блоку открывает меню быстрых действий: принять предложение по конфликту, подсветить цепочку, сбросить правки маршрута.",
          "A right-click on a block opens the quick-action menu: accept a conflict suggestion, highlight the chain, reset the route’s edits.", "ctx",
          tip("То же самое работает на графике движения — просто тяните линию поезда.", "The same works on the train graph — just drag the train line.")),
      ],
    },
    {
      id: "conflicts", icon: "⚠️", level: 1, min: 5,
      title: { ru: "Конфликты: как найти и устранить", en: "Conflicts: how to find and fix them" },
      lead: {
        ru: "Конфликт — это два поезда на одной платформе слишком близко друг к другу (или физически накладывающиеся). Пары оборота одного маршрута конфликтом не считаются.",
        en: "A conflict is two trains on the same platform too close to each other (or physically overlapping). Turnaround pairs of the same route are not counted.",
      },
      steps: [
        S("Задайте строгость: слайдер <b>Мин. интервал для конфликта</b> в боковой панели (по умолчанию 3 минуты). Чем он больше, тем больше конфликтов найдётся.",
          "Set how strict to be: the <b>Min. interval for a conflict</b> slider in the sidebar (3 minutes by default). The larger it is, the more conflicts are found.", "slider"),
        S("Найдите проблему. На табло это красная рамка у блока (справа список «Конфликты» с кнопкой «Решить все»), на графике — красные маркеры, а по всей сети — вкладка «Задержки и проблемы».",
          "Spot the problem. On the board it is a red ring around a block (there is also a “Conflicts” list on the right with a “Resolve all” button), on the graph — red markers, and for the whole network — the “Delays and issues” tab."),
        S("Правый клик по блоку в конфликте → «Найден конфликт — предложение»: приложение подскажет, на сколько минут сдвинуть рейс. Нажмите <b>Применить</b>.",
          "Right-click a block in conflict → “Conflict found — suggestion”: the app tells by how many minutes to shift the trip. Press <b>Apply</b>.", "ctx"),
        S("Конфликтов много? На вкладке «Задержки и проблемы» нажмите <b>Устранить сдвигом</b> на карточке станции — приложение по очереди сдвинет более поздние поезда (каждый — не более чем на 20 минут).",
          "Lots of conflicts? On the “Delays and issues” tab press <b>Fix by shifting</b> on a station card — the app moves the later trains one by one (each by at most 20 minutes)."),
        S("Проверьте результат на табло. Не понравилось — <code>Ctrl+Z</code>.", "Check the result on the board. Don’t like it — press <code>Ctrl+Z</code>.", null,
          warn("Автосдвиг двигает каждый рейс отдельно и не выравнивает цепочку оборота, поэтому после него проверьте обратное направление.", "The auto-shift moves each trip on its own and does not align the turnaround chain, so check the opposite direction afterwards.")),
      ],
    },
    {
      id: "graph", icon: "📈", level: 1, min: 5,
      title: { ru: "График движения поездов", en: "The train graph" },
      lead: {
        ru: "График показывает, как поезда движутся между двумя станциями. Он помогает увидеть, где поезда догоняют друг друга и где слишком большие или неровные интервалы.",
        en: "The graph shows how trains travel between two stations. It helps to see where trains catch up with each other and where intervals are too long or uneven.",
      },
      steps: [
        S("Откройте вкладку <b>График движения</b>. Впишите станцию А и станцию Б (на одном направлении, не обязательно соседние) и нажмите <b>Построить график</b>. Кнопка ⇄ меняет А и Б местами.",
          "Open the <b>Train graph</b> tab. Enter station A and station B (on the same direction, not necessarily neighbours) and press <b>Build graph</b>. The ⇄ button swaps A and B."),
        S("Как читать: <b>по вертикали</b> — станции, <b>по горизонтали</b> — время. Каждая линия — один рейс. Чем круче линия, тем быстрее едет поезд; горизонтальный участок — стоянка на станции.",
          "How to read: <b>vertical</b> — stations, <b>horizontal</b> — time. Each line is one trip. The steeper the line, the faster the train; a flat piece is a stop at a station.", "graph"),
        S("В боковой панели: <b>обратные рейсы</b>, <b>маршруты-соседи</b> (идут лишь по части выбранного участка), <b>конфликты</b>, <b>типы поездов</b>, <b>станции на графике</b> и масштаб. Внизу левой панели выберите маршрут, чтобы скрыть или снова показать его.",
          "In the sidebar: <b>reverse trips</b>, <b>neighbouring routes</b> (that run only a part of the chosen stretch), <b>conflicts</b>, <b>train types</b>, <b>stations on the graph</b> and zoom. Use the route buttons at the bottom of the left panel to hide or show individual routes."),
        S("Красный круг отмечает конфликт на платформе, когда поезда идут слишком близко. Жёлтый ромб отмечает обгон между станциями, когда линии поездов одного направления пересекаются. Наведите курсор — получите описание проблемы и совет. Пересечение линий <i>встречных</i> поездов — это нормально.",
          "A red marker is a conflict. There are two kinds: “station” (two trains on one platform too close) and “overtake” (lines of same-direction trains cross between stations). Hover it to get the problem and a suggestion. Lines of <i>opposite</i> trains crossing is perfectly normal."),
        S("Тяните линию, чтобы сдвинуть рейс (правила <code>Shift</code> и <code>Ctrl</code> те же, что на табло). Клик по линии открывает рейс. Тонкие соединители показывают оборот: где один рейс кончается и начинается обратный.",
          "Drag a line to shift a trip (the <code>Shift</code> and <code>Ctrl</code> rules are the same as on the board). A click on a line opens the trip. Thin connectors show the turnaround: where one trip ends and the reverse one begins."),
      ],
    },
    {
      id: "route", icon: "🧾", level: 0, min: 5,
      title: { ru: "Маршруты и карточка маршрута", en: "Routes and the route card" },
      lead: {
        ru: "Вкладка «Маршруты» — список всех линий сервера. Из неё открывается карточка: полное расписание маршрута на сутки.",
        en: "The “Routes” tab lists every line of the server. From there you open the card: the full-day timetable of a route.",
      },
      steps: [
        S("Откройте раздел <b>Станции и маршруты</b>. Список можно искать по названию, фильтровать по типу и источнику (настоящие / пробные), сортировать щелчком по заголовку столбца. Столбцы справа — статистика опозданий; она копится с момента запуска приложения.",
          "Open <b>Stations and routes</b> from the sidebar. The list can be searched by name, filtered by type and source (real / draft) and sorted by clicking a column header. The columns on the right are delay statistics; they accumulate from the moment the app starts."),
        S("Нажмите на строку — откроется карточка маршрута: остановки (кнопка ⧉ копирует координаты), схема состава поезда и таблица времени.",
          "Click a row to open the route card: stops (the ⧉ button copies coordinates), the train consist diagram and the timetable.", "routecard"),
        S("Как читать таблицу: <b>столбец</b> — один рейс, <b>строка</b> — станция. В ячейке плановое время; в скобках — живое отклонение; <b>!</b> — конфликт; пунктир — ручная правка. Опоздание показывается только на станциях, до которых поезд ещё не доехал.",
          "How to read the table: a <b>column</b> is one trip, a <b>row</b> is a station. A cell shows the planned time; the live deviation is in brackets; <b>!</b> is a conflict; dashes mean a manual edit. A delay is shown only for the stations the train has not reached yet."),
        S("Кнопки в шапке: ☆ (маршрут и его обратное направление попадают в избранное парой), «Обратный маршрут», «Открыть график», «Создать пробный маршрут на основе этого», «Сбросить правки этого маршрута».",
          "Buttons in the header: ☆ (a route and its reverse go to favorites as a pair), “Reverse route”, “Open the train graph”, “Create a draft route based on this”, “Reset edits of this route”."),
        S("Чтобы перенести расписание в игру, скопируйте <b>формулу расписания</b> (кнопка ⧉). Формат <code>D+X*I</code>: <b>D</b> — время первого отправления, <b>X</b> — сколько ещё отправлений, <b>I</b> — интервал. Время всегда в UTC, как ждёт сервер.",
          "To carry a timetable into the game copy the <b>schedule formula</b> (the ⧉ button). The format is <code>D+X*I</code>: <b>D</b> is the first departure time, <b>X</b> is how many more departures, <b>I</b> is the interval. Time is always UTC, as the server expects.", null,
          tip("Рейс, сдвинутый вручную, выводится в формуле отдельной строкой со своим временем.", "A trip shifted by hand is listed as a separate line with its own time.")),
      ],
    },
    {
      id: "drafts", icon: "🧪", level: 1, min: 6,
      title: { ru: "Пробный маршрут: проверить идею до постройки", en: "Draft route: test an idea before building it" },
      lead: {
        ru: "Пробный маршрут существует только в приложении. Он участвует в табло, графике и поиске конфликтов, так что можно заранее увидеть, как новая линия повлияет на сеть.",
        en: "A draft route exists only inside the app. It takes part in the board, the graph and conflict search, so you can see in advance how a new line will affect the network.",
      },
      steps: [
        S("Нажмите <b>+ Создать пробный маршрут</b> (кнопка есть на нескольких вкладках). Откроется форма.", "Press <b>+ New draft route</b> (the button is on several tabs). A form opens."),
        S("Заполните название, номер, цвет и тип. Депо можно не указывать.", "Fill in the name, number, colour and type. The depot is optional.", "draft"),
        S("В блоке <b>Остановки</b> начните вводить название станции и выберите её в списке. Добавьте остановки по порядку. Время стоянки и перегона подставятся автоматически, их можно поправить.",
          "In the <b>Stops</b> block start typing a station name and pick it from the list. Add the stops in order. Dwell and leg times are suggested automatically and can be edited."),
        S("Укажите время отправления с первой станции. Если ввести ещё и <b>интервал</b> (<code>ЧЧ:ММ:СС</code>, например <code>02:00:00</code>), рейсы создадутся на весь день с этим шагом.",
          "Set the departure time from the first station. If you also enter an <b>interval</b> (<code>HH:MM:SS</code>, e.g. <code>02:00:00</code>), trips are generated for the whole day at that step."),
        S("Нажмите <b>Сохранить</b>. Маршрут появится в списке с пометкой «пробный». Отдельные рейсы можно добавлять и удалять в карточке маршрута.",
          "Press <b>Save</b>. The route appears in the list marked as “draft”. Single trips can be added or removed in the route card."),
        S("Быстрый способ: в карточке настоящего маршрута нажмите «Создать пробный маршрут на основе этого» — все остановки и перегоны скопируются, останется их подправить.",
          "A shortcut: in a real route’s card press “Create a draft route based on this” — all stops and leg times are copied, you only tweak them.", null,
          warn("Пробные маршруты не попадают в игру. Чтобы построить линию по-настоящему, используйте формулу расписания из карточки.", "Draft routes do not get into the game. To build the line for real, use the schedule formula from the card.")),
      ],
    },
    {
      id: "problems", icon: "🩺", level: 0, min: 3,
      title: { ru: "Задержки и проблемы: сводка по всей сети", en: "Delays and issues: a summary of the whole network" },
      lead: {
        ru: "Здесь собрано то, что требует внимания: станции с конфликтами и маршруты, которые опаздывают.",
        en: "This tab collects what needs attention: stations with conflicts and routes that run late.",
      },
      steps: [
        S("Откройте вкладку <b>Задержки и проблемы</b>. Переключатель вверху ограничивает сводку всей сетью или только избранным.",
          "Open the <b>Delays and issues</b> tab. The switch at the top limits the summary to the whole network or to favorites only.", "problems"),
        S("Разделы: <b>конфликты по станциям</b>, <b>конфликты по маршрутам</b>, <b>«Опаздывают сейчас»</b> и <b>наибольшее среднее опоздание</b>. Прямой и обратный маршрут показаны одной карточкой — это один и тот же поезд на обороте.",
          "Sections: <b>conflicts by station</b>, <b>conflicts by route</b>, <b>“Delayed now”</b> and <b>largest average delay</b>. A route and its reverse are shown as one card — it is the same train on a turnaround."),
        S("Клик по станции открывает её табло, клик по маршруту — его карточку. На карточке станции есть кнопка <b>Устранить сдвигом</b> (см. «Конфликты»).",
          "A click on a station opens its board, a click on a route opens its card. A station card has the <b>Fix by shifting</b> button (see “Conflicts”)."),
        S("Данные копятся по мере работы: приложение анализирует станции в фоне, поэтому через пару минут после запуска сводка станет полнее. Кнопка «Пересчитать» запускает анализ заново.",
          "Data accumulates while you work: the app analyses stations in the background, so the summary gets fuller a couple of minutes after launch. The “Rescan” button starts the analysis again."),
      ],
    },
    {
      id: "favorites", icon: "⭐", level: 0, min: 2,
      title: { ru: "Избранное: быстрый доступ", en: "Favorites: quick access" },
      lead: { ru: "Часто нужные станции и маршруты можно закрепить, чтобы открывать одним щелчком.", en: "Stations and routes you need often can be pinned and opened in one click." },
      steps: [
        S("Нажмите ☆ слева от названия в списке <b>Станции и маршруты</b>. <b>Избранное</b> поднимается вверх списка.",
          "Press ☆ to the left of a name in <b>Stations and routes</b>. <b>Favorites</b> move to the top of the list.", "fav"),
        S("В боковом меню откройте «Избранное». Станция открывает табло, маршрут — карточку. Крестик × убирает пункт.",
          "Open Favorites in the sidebar. A station opens its board and a route opens its card. The × removes an item."),
        S("Маршрут добавляется <b>парой</b> с обратным направлением; убрав одно, вы убираете оба.", "A route is added as a <b>pair</b> with its reverse direction; removing one removes both."),
        S("Избранное привязано к серверу: при переключении сервера показываются только его станции.", "Favorites belong to a server: after switching servers only its stations are shown.", null,
          tip("Уведомления и «Задержки и проблемы» можно ограничить только избранным.", "Notifications and “Delays and issues” can be limited to favorites only.")),
      ],
    },
    {
      id: "notifications", icon: "🔔", level: 0, min: 2,
      title: { ru: "Уведомления о конфликтах и опозданиях", en: "Notifications about conflicts and delays" },
      lead: { ru: "Приложение может предупредить, пока вы заняты другим окном.", en: "The app can warn you while you are busy in another window." },
      steps: [
        S("Откройте <b>Настройки</b> → блок <b>Уведомления</b>.", "Open <b>Settings</b> → the <b>Notifications</b> block."),
        S("Включите нужные переключатели: уведомления о новых конфликтах платформ и о новых опозданиях. Для опозданий выберите порог в минутах. В установленном приложении можно включить запуск в фоне при входе в систему.",
          "Switch on what you need: notifications about new platform conflicts and new delays. For delays, choose a threshold in minutes. In the installed app, enable background startup to receive notifications after signing in.", "notif"),
        S("Чтобы не получать лишнего, включите «Только по избранному» и задайте паузу между уведомлениями.", "To avoid noise switch on “Favorites only” and set the pause between notifications.", null,
          warn("Если система запретила уведомления, под блоком появится подсказка — разрешите их в настройках системы.", "If the system blocks notifications a hint appears under the block — allow them in the system settings.")),
      ],
    },
    {
      id: "boards", icon: "🖨️", level: 1, min: 8,
      title: { ru: "Редактор: бумажное расписание станции", en: "Editor: a printable station timetable" },
      lead: {
        ru: "Раздел «Генераторы табло» — холст для печатного расписания вроде тех, что висят на остановках: расписание вставляется кнопкой, остальное вы раскладываете сами.",
        en: "The “Board generators” section is a canvas for a printable schedule like those hanging at stops: the schedule is inserted with a button, the rest you arrange yourself.",
      },
      steps: [
        S("Откройте <b>Генераторы табло</b> и выберите <b>размер листа</b> в левой панели. Там же можно задать цвет фона.", "Open <b>Board generators</b> and select the <b>sheet size</b> in the left panel. You can also set the background colour there."),
        S("Выберите станцию и нажмите <b>Вставить расписание станции</b>. Для отдельного маршрута выберите его направление и нажмите «Вставить отправления маршрута». Таблица покажет отправления с начальной станции.", "Select a station and press <b>Insert station schedule</b>. For a single route, pick a direction and press “Insert route departures”. The table lists departures from the first station.", "editor"),
        S("Настройте таблицу: <b>Столбцы</b> (прибытие, отправление, линия, цвет маршрута, направление, платформа) → «Вставить столбцы»; <b>Фильтры</b>; число секций; размер шрифта; пробел между часами; язык холста.", "Tune the table: <b>Columns</b> (arrival, departure, line, route colour, destination, platform) → “Insert columns”; <b>Filters</b>; number of sections; font size; gap between hours; canvas language."),
        S("Добавьте оформление кнопками <b>Вставка</b>: текст, квадрат, круг, треугольник, линия, картинка, схема станции. Каждый объект можно двигать, вращать за угловой маркер (<code>Shift</code> — шаг 45°) и менять в панели «Объект»: цвет, выравнивание, слои, группа (<code>Ctrl+G</code>), копия (<code>Ctrl+D</code>), вид линии, прозрачность.", "Add decoration with the <b>Insert</b> buttons: text, square, circle, triangle, line, image, station scheme. Every object can be dragged, rotated by the corner handle (<code>Shift</code> — 45° steps) and changed in the “Object” panel: colour, alignment, layers, group (<code>Ctrl+G</code>), copy (<code>Ctrl+D</code>), line style, opacity."),
        S("Текст: выберите шрифт в списке с поиском (★ — избранные), кнопка «Шрифты с ПК» подключает установленные в системе, дальше размер, жирность, выравнивание.", "Text: choose a font from the searchable list (★ for favorites); the “PC fonts” button adds those installed in your system; then size, bold, alignment."),
        S("Ячейки таблицы можно править вручную — ваши правки сохраняются и переживают пересборку таблицы. Кнопка «Лист под таблицу» подгоняет размер листа.", "Table cells can be edited by hand — your edits are kept and survive a table rebuild. The “Fit sheet to table” button fits the sheet size."),
        S("Готовое: <b>Экспорт PNG</b> (1×, 2× или 4×), копирование в буфер, сохранение пресета или <b>код для шаринга</b> — текст, который можно отправить другу, а он вставит его через «Импорт кода».", "When finished: <b>Export PNG</b> (1×, 2× or 4×), copy to the clipboard, save as a preset or create a <b>share code</b> — text you can send to a friend who pastes it via “Import code”.", null,
          tip("Масштаб холста — <code>Ctrl</code> + колесо или кнопки +/−. Отмена и возврат — <code>Ctrl+Z</code> / <code>Ctrl+Y</code>.", "Zoom the canvas with <code>Ctrl</code> + wheel or the +/− buttons. Undo and redo with <code>Ctrl+Z</code> / <code>Ctrl+Y</code>.")),
      ],
    },
    {
      id: "scheme", icon: "🗺️", level: 2, min: 10,
      title: { ru: "Схема сети: нарисовать карту линий", en: "Network map: draw a line diagram" },
      lead: {
        ru: "Редактор схем собирает красивую схему линий метро или трамваев из данных сервера, а потом даёт её доработать руками и поделиться.",
        en: "The map editor builds a neat line diagram of metro or tram lines from the server data, then lets you polish it by hand and share it.",
      },
      steps: [
        S("Откройте раздел <b>Схема сети</b> в боковом меню. Если хотите несколько карт (метро, трамваи, вся сеть), добавьте их кнопкой ＋ рядом со списком «Схема»; у каждой свои настройки.", "Open <b>Network map</b> from the sidebar. For several maps (metro, trams, whole network) add them with the ＋ button next to the “Scheme” list; each has its own settings."),
        S("Нажмите <b>Типы маршрутов</b> и отметьте, что рисовать. Затем нажмите <b>Построить из MTR</b> — станции и линии разложатся по реальным координатам.", "Press <b>Route types</b> and tick what to draw. Then press <b>Build from MTR</b> — stations and lines are laid out by real coordinates.", "scheme"),
        S("Если карта уже есть, перед повторным построением приложение покажет, что добавится, исчезнет или переименуется. Ваши ручные правки при этом сохраняются.", "If the map already exists, before a rebuild the app shows what will be added, removed or renamed. Your manual edits are kept."),
        S("Подправьте результат инструментами слева (кнопки подписаны горячими клавишами): <code>V</code> выбор, <code>L</code> линия, <code>S</code> станция, <code>T</code> пересадка, <code>R</code>/<code>O</code>/<code>D</code> фигуры, <code>A</code> текст, <code>I</code> значок. Тяните станции и узлы; двойной щелчок по линии добавляет точку; пустое место с зажатой кнопкой выделяет рамкой.", "Polish the result with the tools on the left (buttons show their hotkeys): <code>V</code> select, <code>L</code> line, <code>S</code> station, <code>T</code> transfer, <code>R</code>/<code>O</code>/<code>D</code> shapes, <code>A</code> text, <code>I</code> icon. Drag stations and nodes; a double click on a line adds a point; dragging on empty space selects with a frame."),
        S("Выберите станцию. Справа в «Порядок линий у станции» задайте порядок на каждой стороне кнопками ↑ / ↓. Номера на конечных можно перетащить. Нажмите на легенду, чтобы настроить строки, заголовок и цвета.", "Select a station. Under “Line order at the station”, use ↑ / ↓ to arrange the lines on each side. Drag route numbers at termini to position them. Select the legend to edit its rows, title, and colours."),
        S("Включите <b>Живые данные</b>, чтобы видеть прямо на схеме красные кольца у станций с конфликтами и пульсацию у опаздывающих линий.", "Switch on <b>Live data</b> to see red rings on stations with conflicts and pulsing on late lines right on the map."),
        S("Поделиться: кнопка <b>Поделиться</b> предлагает сохранить один <b>HTML-файл</b> (откроется у кого угодно, без интернета) или открыть схему <b>в браузере</b>, где она обновляется сама. <b>Экспорт PNG/SVG</b> даёт картинку, а <b>В табло</b> вставляет схему на бумажное расписание.", "To share: the <b>Share</b> button offers to save a single <b>HTML file</b> (opens for anyone, offline) or to open the map <b>in a browser</b> where it refreshes itself. <b>Export PNG/SVG</b> gives a picture and <b>To timetable</b> puts the map onto the printable schedule.", "share",
          tip("Отмена — <code>Ctrl+Z</code>, в том числе для целого «Построить из MTR». Кнопка ⤢ вписывает карту в экран.", "Undo is <code>Ctrl+Z</code>, also for a whole “Build from MTR”. The ⤢ button fits the map to the screen.")),
      ],
    },
    {
      id: "settings", icon: "⚙️", level: 0, min: 4,
      title: { ru: "Настройки: язык, время, внешний вид, обновления", en: "Settings: language, time, looks, updates" },
      lead: { ru: "Настройки сохраняются автоматически и переживают перезапуск.", en: "Settings are saved automatically and survive a restart." },
      steps: [
        S("<b>Язык</b>: «Авто» следует языку системы; язык можно выбрать вручную в списке. <b>Часовой пояс</b>: все времена пересчитываются мгновенно, а сам сервер хранит их в UTC.", "<b>Language</b>: “Auto” follows the system language; you can also pick a language from the list. <b>Time zone</b>: all times are recalculated at once, while the server itself stores them in UTC.", "settings"),
        S("<b>Серверы MTR</b> — список адресов (см. «Быстрый старт»). При смене сервера данные загружаются заново.", "<b>MTR Servers</b> is the list of addresses (see “Quick start”). Switching a server reloads the data."),
        S("<b>Метки маршрутов</b>: для каждого типа (поезд, трамвай, автобус…) выберите форму значка и что внутри — номер, пиктограмма или ничего. Метки появятся в списках, карточках и на табло.", "<b>Route markers</b>: for each type (train, tram, bus…) pick the badge shape and what is inside — a number, an icon or nothing. Markers appear in lists, cards and on the board.", "markers"),
        S("<b>Боковое меню</b> открывает табло, график, редакторы и настройки. Кнопка вверху меню сворачивает его до значков.", "Use the <b>sidebar</b> to open the station board, graph, editors, and settings. The button at the top collapses the menu to icons."),
        S("<b>Обновления</b>: приложение само проверяет новые версии; «Получать бета-версии» даёт новинки раньше, но с возможными ошибками. Кнопка «Проверить обновления» запускает проверку вручную.", "<b>Updates</b>: the app checks for new versions itself; “Receive beta versions” gives new things earlier but with possible bugs. The “Check for updates” button runs a check manually."),
        S("<b>Диагностика</b> → «Отчёт для баг-репорта» сохраняет текстовый файл с версией, состоянием сервера и последними ошибками. Паролей и личных данных в нём нет — смело прикладывайте к сообщению об ошибке.", "<b>Diagnostics</b> → “Bug-report file” saves a text file with the version, server state and recent errors. It contains no passwords or personal data — attach it to a bug report freely."),
      ],
    },
    {
      id: "trouble", icon: "🛟", level: 0, min: 3,
      title: { ru: "Если что-то не работает", en: "If something doesn’t work" },
      lead: { ru: "Частые ситуации и что с ними делать.", en: "Common situations and what to do about them." },
      steps: [
        S("<b>«Нет связи с MTR».</b> Проверьте: сервер запущен; в Настройках выбран правильный адрес; на сервере включена веб-карта (в браузере по этому адресу должна открываться карта). Приложение продолжит показывать последние сохранённые данные.", "<b>“No connection to MTR”.</b> Check that the server is running, the right address is selected in Settings, and the web map is enabled on the server (the map must open in a browser at that address). The app keeps showing the last saved data meanwhile."),
        S("<b>Список станций пуст.</b> Подождите несколько секунд после запуска или смены сервера — данные ещё загружаются.", "<b>The station list is empty.</b> Wait a few seconds after launch or a server switch — the data is still loading."),
        S("<b>Времена «не те».</b> Проверьте часовой пояс в Настройках: по умолчанию берётся пояс системы. На графиках сутки идут от вашей местной полуночи до полуночи.", "<b>The times look wrong.</b> Check the time zone in Settings: the system zone is used by default. Graphs run from your local midnight to midnight."),
        S("<b>Опоздания не видны.</b> Они приходят вместе с живыми данными. Если сервер давно не отвечает, приложение показывает старый снимок и скрывает «живое» отклонение.", "<b>Delays are not visible.</b> They come with the live data. If the server hasn’t answered for long, the app shows an old snapshot and hides the “live” deviation."),
        S("<b>Правки пропали.</b> Правки и избранное хранятся по серверу; проверьте, что выбран тот же сервер, где вы их делали.", "<b>Edits disappeared.</b> Edits and favorites are stored per server; make sure the same server is selected where you made them."),
        S("<b>Ничего не помогло.</b> Сохраните «Отчёт для баг-репорта» (Настройки → Диагностика) и отправьте его через кнопку «Поддержка».", "<b>Nothing helped.</b> Save the “Bug-report file” (Settings → Diagnostics) and send it via the “Support” button."),
      ],
    },
    {
      id: "keys", icon: "⌨️", level: 0, min: 1,
      title: { ru: "Шпаргалка: мышь и горячие клавиши", en: "Cheat sheet: mouse and hotkeys" },
      lead: { ru: "Самые полезные сочетания на табло и графике.", en: "The most useful combinations on the board and graph." },
      steps: [
        S("Распечатайте мысленно — и пользуйтесь:", "Keep these in mind:", "keys",
          tip("В редакторе есть свои клавиши: <code>Ctrl+G</code> группировать, <code>Ctrl+D</code> дублировать, <code>Del</code> удалить; на схеме — буквы инструментов <code>V L S T R O D A I</code>.", "The editor has its own keys: <code>Ctrl+G</code> group, <code>Ctrl+D</code> duplicate, <code>Del</code> delete; on the network map the tool letters <code>V L S T R O D A I</code>.")),
      ],
    },
  ];

  // ---------------------------------------------------------------- отрисовка
  function render(container, lang) {
    if (!container) return;
    const lg = UI[lang] ? lang : "en";
    const ui = UI[lg];
    const pack = PACKS[lg];
    const L = (ru, en) => (lg === "ru" ? ru : pack ? (pack.fig[en] || en) : en);
    // тексты гайда/шага на выбранном языке (для пакета — по id и номеру шага)
    const gTitle = (g) => (pack && pack.g[g.id] ? pack.g[g.id].title : pick(g.title, lg));
    const gLead = (g) => (pack && pack.g[g.id] ? pack.g[g.id].lead : pick(g.lead, lg));
    const sText = (g, i) => (pack && pack.g[g.id] && pack.g[g.id].steps[i] ? pack.g[g.id].steps[i].t : pick(g.steps[i], lg));
    const sNote = (g, i) => { const n = g.steps[i].note; if (!n) return ""; const p = pack && pack.g[g.id] && pack.g[g.id].steps[i]; return p && p.n ? p.n : pick(n, lg); };
    const beta = BETA_STEPS[lg] || BETA_STEPS.en;
    const extra = g => g.id === "magic" ? beta.slice(0, 2) : g.id === "edit" ? beta.slice(2) : [];
    const q = (container._gdQuery || "").trim().toLowerCase();
    const open = new Set(Array.from(container.querySelectorAll(".gd-item.open")).map((e) => e.dataset.id));
    if (!container._gdInit && !open.size) open.add("start");
    container._gdInit = true;

    const text = (g) => [gTitle(g), ...g.steps.map((s, i) => sText(g, i)), ...extra(g)].join(" ").replace(/<[^>]+>/g, " ").toLowerCase();
    const list = GUIDES.filter((g) => !q || text(g).includes(q) || (g.id === "magic" && q === "магик"));

    const items = list.map((g) => {
      const steps = g.steps.map((s, i) => {
        const note = s.note ? `<div class="gd-note gd-${s.note.k}"><b>${esc(ui[s.note.k])}:</b> ${sNote(g, i)}</div>` : "";
        const fig = s.fig && FIG[s.fig] ? `<div class="gd-figwrap">${FIG[s.fig](L, i + 1)}</div>` : "";
        return `<li class="gd-step"><span class="gd-num">${i + 1}</span><div class="gd-stepbody"><div class="gd-text">${sText(g, i)}</div>${fig}${note}</div></li>`;
      }).join("") + extra(g).map((text, i) =>
        `<li class="gd-step"><span class="gd-num">${g.steps.length + i + 1}</span><div class="gd-stepbody"><div class="gd-text">${esc(text)}</div></div></li>`).join("");
      const isOpen = open.has(g.id) || (q && list.length <= 3);
      return `<div class="gd-item instruction-item${isOpen ? " open" : ""}" data-id="${g.id}">
        <div class="gd-head instruction-header">
          <span class="gd-ico">${g.icon}</span>
          <span class="gd-title">${esc(gTitle(g))}${g.hot ? ` <span class="gd-hot">${esc(ui.startHere)}</span>` : ""}</span>
          <span class="gd-meta">${esc(ui.level[g.level])} · ${g.steps.length + extra(g).length} ${esc(ui.steps)} · ~${g.min} ${esc(ui.min)}</span>
          <span class="chevron">▶</span>
        </div>
        <div class="gd-body instruction-body"><p class="gd-lead">${gLead(g)}</p><ol class="gd-steps">${steps}</ol></div>
      </div>`;
    }).join("");

    // Поле поиска создаём один раз, чтобы не терять фокус при перерисовке списка
    let host = container.querySelector(".gd-list");
    if (!host) {
      container.innerHTML = `<p class="gd-intro"></p><p class="gd-order"></p><input type="text" class="gd-search" autocomplete="off"><div class="gd-list"></div>`;
      const inp = container.querySelector(".gd-search");
      inp.addEventListener("input", () => { container._gdQuery = inp.value; render(container, container._gdLang); });
      container.addEventListener("click", (e) => {
        const head = e.target.closest(".gd-head");
        if (head && container.contains(head)) head.closest(".gd-item").classList.toggle("open");
      });
      host = container.querySelector(".gd-list");
    }
    container._gdLang = lang;
    container.querySelector(".gd-intro").textContent = ui.hint;
    container.querySelector(".gd-order").textContent = ui.order;
    container.querySelector(".gd-search").placeholder = ui.search;
    host.innerHTML = items || `<p class="hint">${esc(ui.none)}</p>`;
  }

  window.Guide = { render, addLang, GUIDES, FIG };
})();
