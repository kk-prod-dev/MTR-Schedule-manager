(function(){ window.Guide.addLang("de", {
ui: {
  hint: "Schritt-für-Schritt-Anleitungen für Einsteiger: Thema wählen, öffnen und die Schritte der Reihe nach ausführen. Alle Bilder verwenden erfundene Daten.",
  search: "Anleitung suchen…",
  none: "Nichts gefunden. Versuchen Sie ein anderes Wort.",
  steps: "Schritte",
  min: "Min.",
  level: ["Einsteiger", "Fortgeschritten", "Profi"],
  tip: "Tipp",
  warn: "Wichtig",
  startHere: "Hier beginnen",
  order: "Empfohlene Reihenfolge: „Schnellstart“ → „Die Stationstafel lesen“ → „Eine Fahrt verschieben“ → „Konflikte“. Der Rest nach Bedarf."
},
g: {
  magic: {
    "title": "MAGIC MTR: Karte, Ankünfte und Kontoverknüpfung",
    "lead": "Wenn der Minecraft-Server MAGIC MTR verwendet, stehen seine geografische Karte, eine erweiterte Ankunftstafel sowie Daten zu Depots und Zügen zur Verfügung.",
    "steps": [
      {
        "t": "Wählen Sie Ihren MTR-Server aus und prüfen Sie unter <b>Einstellungen → MAGIC MTR</b> die Dashboard-Adresse. Standardmäßig wird Port <code>8088</code> auf demselben Host verwendet. Eine abweichende Adresse erhalten Sie vom Serveradministrator."
      },
      {
        "t": "Öffnen Sie die <b>Geografische Karte</b>. Falls nötig, wählen Sie „Im Browser öffnen“. Unter den regulären Ankünften der Station finden Sie <b>Die nächsten 24 Stunden</b>. Die Linienkarte zeigt Depot- und Zugdaten, soweit der Server sie bereitstellt."
      },
      {
        "t": "Öffentliche Daten sind ohne Anmeldung verfügbar. Führen Sie für die Kontoverknüpfung <code>/magic auth</code> im Spiel auf demselben Server aus und geben Sie den sechsstelligen Code unter <b>Einstellungen → MAGIC MTR</b> ein. Dort sehen Sie Ihre Bearbeitungsrechte und können die Verknüpfung wieder lösen."
      }
    ]
  },
  start: {
    title: "Schnellstart: verbinden und den ersten Fahrplan öffnen",
    lead: "Sie brauchen einen Minecraft-Server mit der Mod Minecraft Transit Railway und aktivierter Webkarte. Die App verändert nie etwas im Spiel — sie liest nur Daten und zeigt sie übersichtlicher an.",
    steps: [
      { t: "Finden Sie die Webkarten-Adresse Ihres MTR-Servers. Läuft der Server auf Ihrem eigenen Computer, steht die Adresse schon in der Liste: <code>http://localhost:8888</code>. Bei einem fremden Server fragen Sie den Admin nach der Kartenadresse — sie sieht aus wie <code>http://adresse:port</code>." },
      { t: "Öffnen Sie den Tab <b>Einstellungen</b> → Block <b>MTR-Server</b>. Geben Sie die Adresse ins Feld ein, drücken Sie <b>+</b> und wählen Sie den Server im Dropdown darüber aus.", n: "Die Adresse localhost:8888 ist immer vorhanden und kann nicht entfernt werden. Die Schaltfläche <b>−</b> löscht die gewählte Adresse aus der Liste." },
      { t: "Warten Sie ein paar Sekunden. Zeigt die Statuszeile <b>MTR online</b>, sind Stationen und Linien geladen; danach aktualisiert die App die Daten selbstständig.", n: "Steht dort stattdessen „Keine Verbindung zu MTR“, lesen Sie die Anleitung „Wenn etwas nicht funktioniert“." },
      { t: "Öffnen Sie den Tab <b>Stationsfahrplan</b> und tippen Sie einen Stationsnamen. Klicken Sie in der Vorschlagsliste auf die gewünschte Station." },
      { t: "Fertig — unter dem Feld erscheint die Stationstafel. Wie man sie liest, steht in der nächsten Anleitung." }
    ]
  },
  board: {
    title: "Die Stationstafel lesen",
    lead: "Die Tafel zeigt alle Züge, die im Laufe eines Tages an der Station ankommen, nach Bahnsteigen sortiert.",
    steps: [
      { t: "Wählen Sie im Suchfeld eine Station. Das ☆ daneben fügt sie zu den Favoriten hinzu." },
      { t: "Eine <b>Zeile</b> ist ein Bahnsteig, die <b>horizontale Achse</b> ist die Tageszeit von 00:00 bis 24:00 (in Ihrer Zeitzone). Ein <b>Block</b> ist ein Zug: Linienfarbe, Nummer und Ankunftszeit. Die Marke „jetzt“ zeigt den aktuellen Moment." },
      { t: "Der Ring um einen Block zeigt den Zustand der Fahrt:" },
      { t: "Fahren Sie mit der Maus über einen Block, um einen Tooltip zu sehen (Linie, Zeit, Abweichung, Konflikte). Ein Klick auf den Block öffnet die Fahrtkarte, ein Klick auf den Linienname die Linienkarte." },
      { t: "Die linke Seitenleiste enthält Filter für Bahnsteige, Linien und Zugtypen. Zoomen Sie mit den Tasten <b>+</b>/<b>−</b> oder mit <code>Strg</code> + Mausrad über der Tafel. „Filter zurücksetzen“ stellt alles wieder her." },
      { t: "Der Block „Nächste Ankünfte“ listet die nächsten Züge und aktualisiert sich selbst. Der grüne Punkt am Suchfeld bedeutet, dass die Live-Aktualisierung aktiv ist.", n: "„+2“ neben einer Zeit ist eine vom Server gemeldete Live-Verspätung: um wie viele Minuten der Zug dem Fahrplan hinterherhinkt." }
    ]
  },
  edit: {
    title: "Eine Fahrt von Hand verschieben (Drag and Drop)",
    lead: "Behindern sich Züge gegenseitig, können Sie eine Fahrt ziehen und das Ergebnis sofort sehen. Änderungen gelten nur in der App — das Spiel bleibt unverändert. Die Fahrplanformel (siehe „Linien und die Linienkarte“) hilft, das Ergebnis ins Spiel zu übertragen.",
    steps: [
      { t: "Drücken Sie die linke Maustaste auf dem Zugblock und ziehen Sie ihn nach links oder rechts. Die Zeit ändert sich, der Block wird gelb und gestrichelt — das heißt „von Hand geändert“. Beim Ziehen sehen Sie die Verschiebung in Minuten." },
      { t: "Die Wende wird für Sie erledigt. Ein Zug, der die Endstation erreicht, fährt zurück — das ist eine „Wendekette“. Verschieben Sie eine Fahrt, bewegt sich die ganze verbundene Kette mit, sonst würde der Fahrplan auseinanderlaufen. Die Kette sehen Sie mit <code>Strg</code>+Klick auf einen Block; <code>Esc</code> hebt die Hervorhebung auf." },
      { t: "<code>Umschalt</code> + Ziehen verschiebt <b>alle</b> Fahrten der Linie auf einmal (auch die Gegenrichtung)." },
      { t: "<code>Alt</code> + Ziehen nach oben oder unten setzt den Zug auf einen anderen Bahnsteig." },
      { t: "Anders überlegt? <code>Strg+Z</code> macht rückgängig, <code>Strg+Y</code> wiederholt. Die Schaltfläche „Manuelle Änderungen zurücksetzen“ in der Seitenleiste entfernt alle Verschiebungen, „Änderungen dieser Linie zurücksetzen“ in der Linienkarte nur die der Linie." },
      { t: "Ein Rechtsklick auf einen Block öffnet das Schnellmenü: Konfliktvorschlag übernehmen, Kette hervorheben, Änderungen der Linie zurücksetzen.", n: "Dasselbe funktioniert im Zuggraphen — ziehen Sie einfach die Zuglinie." }
    ]
  },
  conflicts: {
    title: "Konflikte: finden und beheben",
    lead: "Ein Konflikt sind zwei Züge am selben Bahnsteig, die zu dicht aufeinander folgen (oder sich physisch überlappen). Wendepaare derselben Linie zählen nicht.",
    steps: [
      { t: "Legen Sie die Strenge fest: der Regler <b>Min. Abstand für einen Konflikt</b> in der Seitenleiste (standardmäßig 3 Minuten). Je größer der Wert, desto mehr Konflikte werden gefunden." },
      { t: "Problem erkennen. Auf der Tafel ist es ein roter Ring um einen Block (rechts steht außerdem eine Liste „Konflikte“ mit der Schaltfläche „Alle lösen“), im Graphen — rote Markierungen, und für das ganze Netz — der Tab „Problembereiche“." },
      { t: "Rechtsklick auf einen Block im Konflikt → „Konflikt gefunden — Vorschlag“: Die App sagt, um wie viele Minuten die Fahrt zu verschieben ist. Drücken Sie <b>Anwenden</b>." },
      { t: "Viele Konflikte? Drücken Sie im Tab „Problembereiche“ auf einer Stationskarte <b>Durch Verschieben beheben</b> — die App verschiebt die späteren Züge nacheinander (jeweils um höchstens 20 Minuten)." },
      { t: "Prüfen Sie das Ergebnis auf der Tafel. Gefällt es nicht — drücken Sie <code>Strg+Z</code>.", n: "Das automatische Verschieben bewegt jede Fahrt einzeln und gleicht die Wendekette nicht an; prüfen Sie danach also die Gegenrichtung." }
    ]
  },
  graph: {
    title: "Der Zuggraph",
    lead: "Der Graph zeigt, wie Züge zwischen zwei Stationen fahren. Er hilft zu erkennen, wo Züge aufeinander auflaufen und wo Abstände zu lang oder ungleichmäßig sind.",
    steps: [
      { t: "Öffnen Sie den Tab <b>Zuggraph</b>. Geben Sie Station A und Station B ein (in derselben Richtung, nicht unbedingt benachbart) und drücken Sie <b>Graph erstellen</b>. Die Taste ⇄ tauscht A und B." },
      { t: "So lesen Sie ihn: <b>vertikal</b> — Stationen, <b>horizontal</b> — Zeit. Jede Linie ist eine Fahrt. Je steiler die Linie, desto schneller der Zug; ein flaches Stück ist ein Halt an einer Station." },
      { t: "In der Seitenleiste: <b>Gegenfahrten</b>, <b>Nachbarlinien</b> (die nur einen Teil des gewählten Abschnitts befahren), <b>Konflikte</b>, <b>Zugtypen</b>, <b>Stationen im Graphen</b> und Zoom. Nutzen Sie die Linienliste unten im linken Filterbereich, um einzelne Linien ein- oder auszublenden." },
      { t: "Eine rote Markierung ist ein Konflikt. Es gibt zwei Arten: „Station“ (zwei Züge am selben Bahnsteig zu dicht) und „Überholung“ (Linien gleichgerichteter Züge kreuzen sich zwischen Stationen). Fahren Sie darüber, um Problem und Vorschlag zu sehen. Kreuzen sich Linien <i>entgegengesetzter</i> Züge, ist das völlig normal." },
      { t: "Ziehen Sie eine Linie, um eine Fahrt zu verschieben (die Regeln für <code>Umschalt</code> und <code>Strg</code> sind wie auf der Tafel). Ein Klick auf eine Linie öffnet die Fahrt. Dünne Verbinder zeigen die Wende: wo eine Fahrt endet und die Gegenfahrt beginnt." }
    ]
  },
  route: {
    title: "Linien und die Linienkarte",
    lead: "Der Tab „Linien“ listet alle Linien des Servers. Von dort öffnen Sie die Karte: den Tagesfahrplan einer Linie.",
    steps: [
      { t: "Öffnen Sie den Tab <b>Linien</b>. Die Liste lässt sich nach Namen durchsuchen, nach Typ und Quelle (echt / Entwurf) filtern und per Klick auf eine Spaltenüberschrift sortieren. Die Spalten rechts sind Verspätungsstatistiken; sie sammeln sich ab dem Start der App an." },
      { t: "Klicken Sie auf eine Zeile, um die Linienkarte zu öffnen: Halte (die Taste ⧉ kopiert Koordinaten), das Zugverband-Diagramm und den Fahrplan." },
      { t: "So lesen Sie die Tabelle: eine <b>Spalte</b> ist eine Fahrt, eine <b>Zeile</b> eine Station. Eine Zelle zeigt die Planzeit; die Live-Abweichung steht in Klammern; <b>!</b> ist ein Konflikt; Striche bedeuten eine manuelle Änderung. Eine Verspätung wird nur für Stationen angezeigt, die der Zug noch nicht erreicht hat." },
      { t: "Schaltflächen im Kopf: ☆ (eine Linie und ihre Gegenlinie kommen als Paar in die Favoriten), „Gegenlinie“, „Zuggraph öffnen“, „Entwurfslinie auf dieser Basis erstellen“, „Änderungen dieser Linie zurücksetzen“." },
      { t: "Um einen Fahrplan ins Spiel zu übernehmen, kopieren Sie die <b>Fahrplanformel</b> (Taste ⧉). Das Format ist <code>D+X*I</code>: <b>D</b> ist die erste Abfahrtszeit, <b>X</b> die Zahl weiterer Abfahrten, <b>I</b> der Takt. Die Zeit ist immer UTC, wie der Server es erwartet.", n: "Eine von Hand verschobene Fahrt steht als eigene Zeile mit eigener Zeit." }
    ]
  },
  drafts: {
    title: "Entwurfslinie: eine Idee testen, bevor man sie baut",
    lead: "Eine Entwurfslinie existiert nur in der App. Sie fließt in Tafel, Graph und Konfliktsuche ein, sodass Sie vorab sehen, wie eine neue Linie das Netz beeinflusst.",
    steps: [
      { t: "Drücken Sie <b>+ Neue Entwurfslinie</b> (die Schaltfläche gibt es in mehreren Tabs). Ein Formular öffnet sich." },
      { t: "Füllen Sie Name, Nummer, Farbe und Typ aus. Das Depot ist optional." },
      { t: "Tippen Sie im Block <b>Halte</b> einen Stationsnamen und wählen Sie ihn aus der Liste. Fügen Sie die Halte der Reihe nach hinzu. Halte- und Fahrzeiten werden automatisch vorgeschlagen und lassen sich ändern." },
      { t: "Legen Sie die Abfahrtszeit an der ersten Station fest. Geben Sie zusätzlich einen <b>Takt</b> an (<code>HH:MM:SS</code>, z. B. <code>02:00:00</code>), werden Fahrten für den ganzen Tag in diesem Abstand erzeugt." },
      { t: "Drücken Sie <b>Speichern</b>. Die Linie erscheint in der Liste mit der Kennzeichnung „Entwurf“. Einzelne Fahrten können in der Linienkarte hinzugefügt oder entfernt werden." },
      { t: "Eine Abkürzung: Drücken Sie in der Karte einer echten Linie „Entwurfslinie auf dieser Basis erstellen“ — alle Halte und Fahrzeiten werden kopiert, Sie passen sie nur an.", n: "Entwurfslinien gelangen nicht ins Spiel. Um die Linie wirklich zu bauen, nutzen Sie die Fahrplanformel aus der Karte." }
    ]
  },
  problems: {
    title: "Problembereiche: eine Übersicht des ganzen Netzes",
    lead: "Dieser Tab sammelt, was Aufmerksamkeit braucht: Stationen mit Konflikten und Linien mit Verspätung.",
    steps: [
      { t: "Öffnen Sie den Tab <b>Problembereiche</b>. Der Schalter oben beschränkt die Übersicht auf das ganze Netz oder nur auf Favoriten." },
      { t: "Abschnitte: <b>Konflikte nach Station</b>, <b>Konflikte nach Linie</b>, <b>„Jetzt verspätet“</b> und <b>größte durchschnittliche Verspätung</b>. Eine Linie und ihre Gegenlinie erscheinen als eine Karte — es ist derselbe Zug bei der Wende." },
      { t: "Ein Klick auf eine Station öffnet ihre Tafel, ein Klick auf eine Linie ihre Karte. Eine Stationskarte hat die Schaltfläche <b>Durch Verschieben beheben</b> (siehe „Konflikte“)." },
      { t: "Die Daten sammeln sich während der Arbeit: Die App analysiert Stationen im Hintergrund, die Übersicht wird also einige Minuten nach dem Start vollständiger. Die Schaltfläche „Neu scannen“ startet die Analyse erneut." }
    ]
  },
  favorites: {
    title: "Favoriten: Schnellzugriff",
    lead: "Häufig benötigte Stationen und Linien lassen sich anheften und mit einem Klick öffnen.",
    steps: [
      { t: "Drücken Sie ☆ links neben einem Namen unter <b>Stationen und Linien</b>. <b>Favoriten</b> stehen oben." },
      { t: "Die Favoriten stehen in der Seitenleiste. Das × entfernt einen Eintrag." },
      { t: "Eine Linie wird als <b>Paar</b> mit ihrer Gegenrichtung hinzugefügt; wird eine entfernt, verschwinden beide." },
      { t: "Favoriten gehören zu einem Server: Nach dem Serverwechsel werden nur dessen Stationen angezeigt.", n: "Benachrichtigungen und „Problembereiche“ lassen sich auf Favoriten beschränken." }
    ]
  },
  notifications: {
    title: "Benachrichtigungen über Konflikte und Verspätungen",
    lead: "Die App kann Sie warnen, während Sie in einem anderen Fenster arbeiten.",
    steps: [
      { t: "Öffnen Sie <b>Einstellungen</b> → Block <b>Benachrichtigungen</b>." },
      { t: "Aktivieren Sie, was Sie brauchen: Meldungen über neue Bahnsteigkonflikte und neue Verspätungen. Für Verspätungen wählen Sie die Schwelle in Minuten." },
      { t: "Gegen zu viel Lärm aktivieren Sie „Nur Favoriten“ und stellen die Pause zwischen den Benachrichtigungen ein.", n: "Blockiert das System Benachrichtigungen, erscheint unter dem Block ein Hinweis — erlauben Sie sie in den Systemeinstellungen." }
    ]
  },
  boards: {
    title: "Editor: ein druckbarer Stationsfahrplan",
    lead: "Der Tab „Editor“ → „Fahrplan“ ist eine Zeichenfläche für einen druckbaren Aushang, wie er an Haltestellen hängt: Der Fahrplan wird per Schaltfläche eingefügt, den Rest gestalten Sie selbst.",
    steps: [
      { t: "Öffnen Sie den <b>Editor</b> und wählen Sie den Modus <b>Fahrplan</b>. Wählen Sie die Blattgröße (A4 hoch, A4 quer oder frei) und die Hintergrundfarbe." },
      { t: "Wählen Sie eine Station und klicken Sie auf <b>Stationsfahrplan einfügen</b>. Für eine Linie wählen Sie ihre Richtung und fügen die Abfahrten ab der ersten Station ein." },
      { t: "Passen Sie die Tabelle an: <b>Spalten</b> (Ankunft, Abfahrt, Linie, Linienfarbe, Ziel, Bahnsteig) → „Spalten einfügen“; <b>Filter</b>; Anzahl der Abschnitte; Schriftgröße; Abstand zwischen den Stunden; Sprache der Zeichenfläche." },
      { t: "Dekorieren Sie mit den <b>Einfügen</b>-Tasten: Text, Quadrat, Kreis, Dreieck, Linie, Bild, Stationsplan. Jedes Objekt lässt sich ziehen, am Eckgriff drehen (<code>Umschalt</code> — 45°-Schritte) und im Panel „Objekt“ ändern: Farbe, Ausrichtung, Ebenen, Gruppe (<code>Strg+G</code>), Kopie (<code>Strg+D</code>), Linienstil, Deckkraft." },
      { t: "Text: Wählen Sie eine Schrift aus der durchsuchbaren Liste (★ für Favoriten); die Schaltfläche „PC-Schriften“ ergänzt die im System installierten; dann Größe, Fett, Ausrichtung." },
      { t: "Tabellenzellen lassen sich von Hand bearbeiten — Ihre Änderungen bleiben erhalten und überstehen einen Neuaufbau der Tabelle. Die Schaltfläche „Blatt an Tabelle anpassen“ passt die Blattgröße an." },
      { t: "Am Ende: <b>PNG exportieren</b> (1×, 2× oder 4×), in die Zwischenablage kopieren, als Vorlage speichern oder einen <b>Teilen-Code</b> erzeugen — Text, den Sie einem Freund schicken können und der ihn über „Code importieren“ einfügt.", n: "Zoomen Sie die Zeichenfläche mit <code>Strg</code> + Mausrad oder den Tasten +/−. Rückgängig und Wiederholen mit <code>Strg+Z</code> / <code>Strg+Y</code>." }
    ]
  },
  scheme: {
    title: "Netzplan: ein Liniennetzplan zeichnen",
    lead: "Der Plan-Editor erstellt aus den Serverdaten einen sauberen Liniennetzplan für U-Bahn- oder Straßenbahnlinien; danach können Sie ihn von Hand verfeinern und teilen.",
    steps: [
      { t: "Öffnen Sie <b>Netzplan</b> in der Seitenleiste. Mit ＋ neben der Planauswahl legen Sie weitere Pläne mit eigenen Einstellungen an." },
      { t: "Drücken Sie <b>Linientypen</b> und haken Sie an, was gezeichnet werden soll. Dann <b>Aus MTR erstellen</b> — Stationen und Linien werden nach echten Koordinaten angeordnet." },
      { t: "Existiert der Plan schon, zeigt die App vor einem Neuaufbau, was hinzugefügt, entfernt oder umbenannt wird. Ihre manuellen Änderungen bleiben erhalten." },
      { t: "Verfeinern Sie das Ergebnis mit den Werkzeugen links (die Tasten zeigen ihre Kürzel): <code>V</code> Auswahl, <code>L</code> Linie, <code>S</code> Station, <code>T</code> Umstieg, <code>R</code>/<code>O</code>/<code>D</code> Formen, <code>A</code> Text, <code>I</code> Symbol. Ziehen Sie Stationen und Knoten; ein Doppelklick auf eine Linie fügt einen Punkt hinzu; Ziehen auf leerer Fläche wählt mit einem Rahmen aus." },
      { t: "Wählen Sie eine Station und ändern Sie rechts die Linienreihenfolge je Seite mit ↑ und ↓. Endnummern lassen sich ziehen. Klicken Sie auf die Legende, um ihre Zeilen und Farben zu bearbeiten." },
      { t: "Aktivieren Sie <b>Live-Daten</b>, um rote Ringe an Stationen mit Konflikten und pulsierende Linien bei Verspätung direkt auf dem Plan zu sehen." },
      { t: "Zum Teilen: Die Schaltfläche <b>Teilen</b> bietet an, eine einzelne <b>HTML-Datei</b> zu speichern (öffnet sich bei jedem, auch offline) oder den Plan <b>im Browser</b> zu öffnen, wo er sich selbst aktualisiert. <b>PNG/SVG exportieren</b> liefert ein Bild und <b>In den Fahrplan</b> setzt den Plan auf den druckbaren Aushang.", n: "Rückgängig ist <code>Strg+Z</code>, auch für ein ganzes „Aus MTR erstellen“. Die Taste ⤢ passt den Plan an den Bildschirm an." }
    ]
  },
  settings: {
    title: "Einstellungen: Sprache, Zeit, Aussehen, Updates",
    lead: "Einstellungen werden automatisch gespeichert und überstehen einen Neustart.",
    steps: [
      { t: "<b>Sprache</b>: „Auto“ folgt der Systemsprache; verfügbar sind RU, EN, DE, FR, PL, PT und CS. <b>Zeitzone</b>: Alle Zeiten werden sofort umgerechnet, der Server selbst speichert sie in UTC." },
      { t: "<b>MTR-Server</b> ist die Adressliste (siehe „Schnellstart“). Ein Serverwechsel lädt die Daten neu." },
      { t: "<b>Linienmarken</b>: Wählen Sie für jeden Typ (Zug, Straßenbahn, Bus …) die Form der Marke und den Inhalt — Nummer, Symbol oder nichts. Marken erscheinen in Listen, Karten und auf der Tafel." },
      { t: "Über die <b>Seitenleiste</b> öffnen Sie Stationstafel, Zuggraph, Editoren und Einstellungen. Die obere Schaltfläche klappt das Menü ein." },
      { t: "<b>Updates</b>: Die App sucht selbst nach neuen Versionen; „Beta-Versionen erhalten“ bringt Neues früher, aber mit möglichen Fehlern. Die Schaltfläche „Nach Updates suchen“ startet eine manuelle Prüfung." },
      { t: "<b>Diagnose</b> → „Fehlerbericht-Datei“ speichert eine Textdatei mit Version, Serverstatus und letzten Fehlern. Sie enthält keine Passwörter oder persönlichen Daten — hängen Sie sie ruhig an einen Fehlerbericht an." }
    ]
  },
  trouble: {
    title: "Wenn etwas nicht funktioniert",
    lead: "Häufige Situationen und was man dagegen tut.",
    steps: [
      { t: "<b>„Keine Verbindung zu MTR“.</b> Prüfen Sie, ob der Server läuft, in den Einstellungen die richtige Adresse gewählt ist und die Webkarte auf dem Server aktiviert ist (die Karte muss sich unter dieser Adresse im Browser öffnen lassen). Die App zeigt währenddessen die zuletzt gespeicherten Daten." },
      { t: "<b>Die Stationsliste ist leer.</b> Warten Sie nach dem Start oder einem Serverwechsel ein paar Sekunden — die Daten werden noch geladen." },
      { t: "<b>Die Zeiten wirken falsch.</b> Prüfen Sie die Zeitzone in den Einstellungen: Standardmäßig wird die Systemzone verwendet. Graphen laufen von Ihrer lokalen Mitternacht bis Mitternacht." },
      { t: "<b>Verspätungen sind nicht sichtbar.</b> Sie kommen mit den Live-Daten. Hat der Server lange nicht geantwortet, zeigt die App einen alten Stand und blendet die „Live“-Abweichung aus." },
      { t: "<b>Änderungen sind verschwunden.</b> Änderungen und Favoriten werden pro Server gespeichert; stellen Sie sicher, dass derselbe Server gewählt ist wie bei der Bearbeitung." },
      { t: "<b>Nichts hat geholfen.</b> Speichern Sie die „Fehlerbericht-Datei“ (Einstellungen → Diagnose) und senden Sie sie über die Schaltfläche „Support“." }
    ]
  },
  keys: {
    title: "Spickzettel: Maus und Tastenkürzel",
    lead: "Die nützlichsten Kombinationen auf Tafel und Graph.",
    steps: [
      { t: "Merken Sie sich diese:", n: "Der Editor hat eigene Tasten: <code>Strg+G</code> gruppieren, <code>Strg+D</code> duplizieren, <code>Entf</code> löschen; auf dem Netzplan die Werkzeugbuchstaben <code>V L S T R O D A I</code>." }
    ]
  }
},
fig: {
  "MTR Servers": "MTR-Server",
  "MTR online": "MTR online",
  "Settings: server list": "Einstellungen: Serverliste",
  "+ New draft route": "+ Neue Entwurfslinie",
  "Station search with suggestions": "Stationssuche mit Vorschlägen",
  "now": "jetzt",
  "conflict": "Konflikt",
  "late": "verspätet",
  "early": "verfrüht",
  "platform moved": "Bahnsteig geändert",
  "edited by hand": "von Hand geändert",
  "Board of station Alpha": "Tafel der Station Alpha",
  "Red ring": "Roter Ring",
  "conflict: too close to another train": "Konflikt: zu dicht an anderem Zug",
  "Amber": "Gelbbraun",
  "the train is late": "der Zug ist verspätet",
  "Mint": "Mint",
  "arrives ahead of schedule": "kommt früher als geplant",
  "Blue": "Blau",
  "platform changed by hand": "Bahnsteig von Hand geändert",
  "Yellow dashes": "Gelb gestrichelt",
  "you moved the time": "Zeit von Ihnen verschoben",
  "What the rings mean": "Bedeutung der Ringe",
  "min": "Min.",
  "↳ the reverse-direction trip (turnaround chain) moves along": "↳ die Gegenfahrt (Wendekette) wandert mit",
  "all trips": "alle Fahrten",
  "platform": "Bahnsteig",
  "undo": "Rückgängig",
  "Ctrl+click": "Strg+Klick",
  "chain": "Kette",
  "Dragging a train block": "Zugblock ziehen",
  "Conflict found — suggestion:": "Konflikt gefunden — Vorschlag:",
  "Shift L3 by 4 min": "L3 um 4 Min. verschieben",
  "Apply": "Anwenden",
  "Highlight turnaround chain": "Wendekette hervorheben",
  "↩ Reset route edits": "↩ Linienänderungen zurücksetzen",
  "Open route card": "Linienkarte öffnen",
  "Context menu of a block": "Kontextmenü eines Blocks",
  "Min. interval for a conflict": "Min. Abstand für Konflikt",
  "3 min": "3 Min.",
  "Platforms": "Bahnsteige",
  "Routes": "Linien",
  "Sidebar filters": "Filter der Seitenleiste",
  "Overtake: L3 catches up with R1": "Überholung: L3 holt R1 ein",
  "Tip: move R1 3 min earlier": "Tipp: R1 3 Min. früher legen",
  "Train graph Alpha — Delta": "Zuggraph Alpha — Delta",
  "Reverse": "Gegenlinie",
  "Graph": "Graph",
  "Draft from this": "Entwurf daraus",
  "Reset edits": "Änderungen zurücksetzen",
  "“!” conflict · dashes — manual edit · (+2) — live delay, min": "„!“ Konflikt · Striche — manuelle Änderung · (+2) — Live-Verspätung, Min.",
  "Route card": "Linienkarte",
  "Name": "Name",
  "Number": "Nummer",
  "Color": "Farbe",
  "Type": "Typ",
  "Departure": "Abfahrt",
  "Interval": "Takt",
  "Stops": "Halte",
  "Add a station…": "Station hinzufügen…",
  "Save": "Speichern",
  "Cancel": "Abbrechen",
  "Draft route form": "Formular Entwurfslinie",
  "Whole network": "Ganzes Netz",
  "Favorites": "Favoriten",
  "Conflicts by station": "Konflikte nach Station",
  "Delayed now": "Jetzt verspätet",
  "Largest average delay": "Größte Ø Verspätung",
  "Fix by shifting": "Durch Verschieben beheben",
  "The “Problem areas” tab": "Der Tab „Problembereiche“",
  "Quick-access bar: click to open, × to remove": "Schnellzugriff: Klick öffnet, × entfernt",
  "Notifications": "Benachrichtigungen",
  "New platform conflicts": "Neue Bahnsteigkonflikte",
  "New delays": "Neue Verspätungen",
  "Delay threshold": "Verspätungsschwelle",
  "Favorites only": "Nur Favoriten",
  "Notification settings": "Benachrichtigungseinstellungen",
  "Insert · Object · Text": "Einfügen · Objekt · Text",
  "Departures": "Abfahrten",
  "Insert station schedule": "Stationsfahrplan einfügen",
  "Editor: printable station timetable": "Editor: druckbarer Stationsfahrplan",
  "Build from MTR": "Aus MTR erstellen",
  "Export PNG": "PNG exportieren",
  "Share": "Teilen",
  "Properties": "Eigenschaften",
  "Network map (made-up)": "Netzplan (erfunden)",
  "Share the map": "Plan teilen",
  "HTML file": "HTML-Datei",
  "One file: opens anywhere, even offline.": "Eine Datei: öffnet überall, auch offline.",
  "Save HTML file": "HTML-Datei speichern",
  "In a browser": "Im Browser",
  "While the app runs, the tab refreshes itself.": "Solange die App läuft, aktualisiert sich der Tab.",
  "Open in browser": "Im Browser öffnen",
  "The Share dialog": "Der Teilen-Dialog",
  "Route markers": "Linienmarken",
  "Shape and content are set separately for each route type": "Form und Inhalt je Linientyp getrennt einstellbar",
  "Route marker shapes": "Formen der Linienmarken",
  "Language": "Sprache",
  "Time zone": "Zeitzone",
  "Interface": "Oberfläche",
  "☐ new look": "☐ neues Aussehen",
  "Updates": "Updates",
  "☐ beta builds": "☐ Beta-Versionen",
  "Diagnostics": "Diagnose",
  "bug-report file": "Fehlerbericht-Datei",
  "The Settings tab": "Der Tab Einstellungen",
  "zoom the board and graph": "Tafel und Graph zoomen",
  "shift all trips of a route": "alle Fahrten einer Linie verschieben",
  "other platform": "anderer Bahnsteig",
  "highlight turnaround chain": "Wendekette hervorheben",
  "clear highlight / selection": "Hervorhebung / Auswahl aufheben",
  "undo / redo": "rückgängig / wiederholen",
  "en": "de",
  "Hotkeys": "Tastenkürzel"
}
}); })();
