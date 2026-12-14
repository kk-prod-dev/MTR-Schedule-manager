{
  const keys = ["localSourceServer", "localSourceEdits", "localEditsTitle", "localEditsHint", "localServerHint",
    "localEditsEmpty", "localResetProfile", "localResetConfirm", "localEditsArchive", "localEditedTrips",
    "localTripEdit", "localRouteEdit", "localPlatformEdit", "localRevert", "localClose"];
  const translations = {
    ru: ["Данные сервера", "Локальный вариант", "Список правок", "Правки хранятся в приложении и не отправляются на игровой сервер.",
      "Просмотр данных игрового сервера", "У текущего профиля нет правок.", "Сбросить правки текущего сервера",
      "Сбросить все локальные правки для {server}?", "Архив старых правок без привязки к профилю сохранён.",
      "Изменено рейсов в этом виде: {n}", "Рейс {route}", "Сдвиг маршрута {route}", "Платформа · {route} · {station} · {time}", "Отменить правку", "Закрыть"],
    en: ["Server data", "Local version", "Changes", "Edits stay in the app and are never sent to the game server.",
      "Viewing game server data", "This profile has no edits.", "Reset edits for this server",
      "Reset all local edits for {server}?", "Legacy edits without a profile have been archived.",
      "Edited trips in this view: {n}", "Trip · {route}", "Route shift · {route}", "Platform · {route} · {station} · {time}", "Revert edit", "Close"],
    de: ["Serverdaten", "Lokale Fassung", "Änderungen", "Änderungen bleiben in der App und werden nicht an den Spielserver gesendet.",
      "Daten des Spielservers werden angezeigt", "Dieses Profil hat keine Änderungen.", "Änderungen dieses Servers zurücksetzen",
      "Alle lokalen Änderungen für {server} zurücksetzen?", "Alte Änderungen ohne Profil wurden archiviert.",
      "Geänderte Fahrten in dieser Ansicht: {n}", "Fahrt · {route}", "Linienverschiebung · {route}", "Gleis · {route} · {station} · {time}", "Änderung zurücknehmen", "Schließen"],
    fr: ["Données du serveur", "Version locale", "Modifications", "Les modifications restent dans l’application et ne sont jamais envoyées au serveur de jeu.",
      "Affichage des données du serveur de jeu", "Ce profil ne comporte aucune modification.", "Réinitialiser les modifications de ce serveur",
      "Réinitialiser toutes les modifications locales pour {server} ?", "Les anciennes modifications sans profil ont été archivées.",
      "Trajets modifiés dans cette vue : {n}", "Trajet · {route}", "Décalage de ligne · {route}", "Voie · {route} · {station} · {time}", "Annuler la modification", "Fermer"],
    pl: ["Dane serwera", "Wersja lokalna", "Zmiany", "Zmiany pozostają w aplikacji i nie są wysyłane do serwera gry.",
      "Widok danych serwera gry", "Ten profil nie ma zmian.", "Zresetuj zmiany na tym serwerze",
      "Zresetować wszystkie lokalne zmiany dla {server}?", "Starsze zmiany bez przypisanego profilu zarchiwizowano.",
      "Zmienione kursy w tym widoku: {n}", "Kurs · {route}", "Przesunięcie linii · {route}", "Tor · {route} · {station} · {time}", "Cofnij zmianę", "Zamknij"],
    pt: ["Dados do servidor", "Versão local", "Alterações", "As alterações ficam na aplicação e nunca são enviadas para o servidor do jogo.",
      "A ver dados do servidor do jogo", "Este perfil não tem alterações.", "Repor as alterações deste servidor",
      "Repor todas as alterações locais de {server}?", "As alterações antigas sem perfil foram arquivadas.",
      "Serviços alterados nesta vista: {n}", "Serviço · {route}", "Desvio horário da linha · {route}", "Via · {route} · {station} · {time}", "Reverter alteração", "Fechar"],
    cs: ["Data serveru", "Místní verze", "Změny", "Změny zůstávají v aplikaci a na herní server se neodesílají.",
      "Zobrazení dat herního serveru", "Tento profil nemá žádné změny.", "Obnovit změny tohoto serveru",
      "Zrušit všechny místní změny pro {server}?", "Starší změny bez přiřazeného profilu byly archivovány.",
      "Upravené spoje v tomto zobrazení: {n}", "Spoj · {route}", "Posun linky · {route}", "Kolej · {route} · {station} · {time}", "Vrátit změnu", "Zavřít"],
  };
  for (const [language, messages] of Object.entries(translations)) {
    Object.assign(I18N[language], Object.fromEntries(keys.map((key, index) => [key, messages[index]])));
  }
}
