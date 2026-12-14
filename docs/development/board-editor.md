# Редактор печатных табло

`public/boardEditor.js` экспортирует глобальный `BoardEditor`. Холст использует Fabric.js 5.5.2 из `public/vendor/fabric.min.js`, подключённого в `public/index.html` обычным script. Для импорта расписания ищите `insertStationSchedule`, `insertRouteSchedule`, для отрисовки — `rebuildTimetable`, для вывода — `exportImage` и `exportPng`.

- Живое расписание/рейсы становятся группами Fabric с метаданными `beRole`, `beCol`, `beSection`. `lastSchedule` хранит исходные записи для перестройки и фильтрации, `tableEdits` — `cellText`, `header`, `cellStyle`, `headerStyle`. При изменении структуры групп или текста сохраните применение переопределений после перестройки и перезапуска, включая старые пресеты.
- `serializeCanvas` и методы `BoardEditor` передают холст, пресеты, расписание и правки в общие настройки через `boardEditorPrefsFields` и `loadPrefsFromServer` в `public/app.js`. См. [хранение настроек](persistence.md). UI включает режимы табло и схемы сети; разметка и переключатели находятся в `public/index.html`.
- `insertStationScheme` вызывает `NetworkScheme.createStationScheme(stationId)` и открывает новую редактируемую [схему сети](network-map.md) по всем маршрутам станции. Кнопка «В табло» на схеме возвращает PNG через `BoardEditor.insertImageDataUrl`.
- Проверяйте импорт, перестройку после изменения фильтра, пользовательские поля, восстановление холста и PNG в отдельном профиле. Закрытие приложения сохраняет текущее состояние.
