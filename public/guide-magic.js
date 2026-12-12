// Help translations for the additional MAGIC languages.
window.Guide.addLang("nl", {
  "ui": {
    "hint": "Stap-voor-stap gids voor beginners: kies een onderwerp, open het en volg de stappen in volgorde. Alle foto's gebruiken verzonnen gegevens.",
    "search": "Zoek een gids...",
    "none": "Nog een woord.",
    "steps": "stappen",
    "min": "min.",
    "level": [
      "Beginners",
      "Intermediair",
      "Geavanceerd"
    ],
    "tip": "Tip",
    "warn": "Belangrijk",
    "startHere": "Begin hier .",
    "order": "Aanbevolen volgorde: “Snelle start” → “Lezen van het bord” → “Verplaatsen van reizen” → “Conflicten”."
  },
  "g": {
    "magic": {
      "title": "MAGIC MTR: kaart, aankomsten en account koppelen",
      "lead": "Als de Minecraft-server MAGIC MTR gebruikt, toont de app de geografische kaart, uitgebreidere aankomsten en gegevens over depots en treinen.",
      "steps": [
        {
          "t": "Selecteer de MTR-server en controleer het dashboardadres bij <b>Instellingen → MAGIC MTR</b>. Standaard wordt poort <code>8088</code> op dezelfde host gebruikt. Vraag de beheerder om het adres als het dashboard elders staat."
        },
        {
          "t": "Open de <b>Geografische kaart</b>. Kies zo nodig ‘Openen in browser’. Onder de gewone aankomsten op het station staat <b>De komende 24 uur</b>. De lijnkaart toont depot- en treingegevens als de server die levert."
        },
        {
          "t": "Openbare gegevens zijn zonder aanmelding beschikbaar. Voer op dezelfde server in het spel <code>/magic auth</code> uit en voer de zescijferige code in bij <b>Instellingen → MAGIC MTR</b>. Daar ziet u of u de kaart kunt bewerken en kunt u het account ontkoppelen."
        }
      ]
    },
    "start": {
      "title": "Snelle start: verbinding en open uw eerste tijdschema",
      "lead": "Je hebt een Minecraft-server nodig met de Minecraft Transit Railway mod en de webkaart ingeschakeld.",
      "steps": [
        {
          "t": "Zoek het webkaartadres van uw MTR-server. <code>http://localhost:8888</code>. Voor iemand anders’ ' s server vragen de beheerder voor de kaart adres — het lijkt op <code>http://address:port</code>."
        },
        {
          "t": "Open het tabblad <b>Settings</b> → <b>MTR Servers</b> blok. Typ het adres in het veld, druk op <b>+</b>, en kies vervolgens de server in de drop-down hierboven.",
          "n": "Het adres localhost:8888 is altijd aanwezig en kan niet worden verwijderd. De knop <b>−</b> verwijdert het geselecteerde adres uit de lijst."
        },
        {
          "t": "Wanneer de statuslijn <b>MTR online</b>, stations en routes worden geladen; daarna wordt de app de gegevens zelf bijgewerkt.",
          "n": "Als er in plaats daarvan staat’ Geen verbinding met MTR’, zie de gids’ Als iets niet werkt’."
        },
        {
          "t": "Open het tabblad <b> Station schedule </b> en begin met het typen van een stationsnaam. Klik op die die je nodig hebt in de suggestielijst."
        },
        {
          "t": "De stationsbord wordt onder het veld weergegeven."
        }
      ]
    },
    "board": {
      "title": "Het lezen van de stationsbord",
      "lead": "Het bord toont elke trein die gedurende een dag op het station aankomt, gesorteerd naar platform.",
      "steps": [
        {
          "t": "Selecteer een station in het zoekveld."
        },
        {
          "t": "A <b>rijen</b> Het is een platform, de <b>horizontale as</b> is het tijdstip van de dag van 00:00 tot 24:00 (in uw tijdzone). <b>blok</b> Het “now” -teken geeft het huidige moment aan."
        },
        {
          "t": "De ring rond een blok vertelt de staat van de reis:"
        },
        {
          "t": "Als je op een blok klikt, wordt de reiskaart geopend, en als je op de routenaam klikt, wordt de routekaart geopend."
        },
        {
          "t": "De linker zijbalk heeft filters voor platforms, routes en treinsoorten. Zoom met de <b>+</b>/<b>−</b> knoppen of <code>Ctrl</code>+ muiswiel over het bord. “Reset filters” brengt alles terug."
        },
        {
          "t": "Het blok “Bijkomende aankomsten” geeft een lijst van de dichtstbijzijnde treinen en verfriss zich.",
          "n": "“+2” Naast een tijd is een live vertraging gemeld door de server: hoeveel minuten de trein achteruit is."
        }
      ]
    },
    "edit": {
      "title": "Verplaats een reis met de hand (drop-and-drop)",
      "lead": "Als de treinen elkaar in de weg krijgen, kun je een reis slepen en het resultaat direct zien. Bewerkingen leven alleen binnen de app’ het spel is niet veranderd. De schemaformule (zie — Routes en de route kaart’ ) helpt het resultaat in het spel te brengen.",
      "steps": [
        {
          "t": "Druk op het treinblok met de linkermuisknop en sleep het links of rechts. De tijd verandert en het blok wordt geel en gestroefd, wat betekent dat “handbewerkte”."
        },
        {
          "t": "Een trein die het eindpunt bereikt, gaat terug, dat is een —  — rondloop keten. Wanneer je een reis verschuift, beweegt de hele gekoppelde keten ermee, anders zou het tijdschema uit elkaar drijven. Om de keten te zien, klik op een blok <code>Ctrl</code> +; <code>Esc</code> maakt het hoogtepunt vrij."
        },
        {
          "t": "<code>Shift</code> + sleepverschuivingen <b> alle </b> reizen van de route tegelijk (ook de omgekeerde richting)."
        },
        {
          "t": "<code>Alt</code> + het naar boven of naar beneden trekken verplaatst de trein naar een ander platform."
        },
        {
          "t": "Heb je van gedachten veranderd? <code>Ctrl+Z</code> het vernietigt, <code>Ctrl+Y</code> De “Reset manual edits” sidebar knop verwijdert elke verschuiving, en “Reset edits van deze route” in de route kaart maakt alleen die route vrij."
        },
        {
          "t": "Met een rechterkliek op een blok wordt het menu voor snelle actie geopend: een conflictvoorstel accepteren, de keten markeren, de bewerkingen van de route’ s opnieuw instellen.",
          "n": "Hetzelfde werkt op de treingrafiek — gewoon trek de treinlijn."
        }
      ]
    },
    "conflicts": {
      "title": "Conflicten: hoe ze te vinden en op te lossen",
      "lead": "Een conflict is twee treinen op hetzelfde platform te dicht bij elkaar (of fysiek overlappen).",
      "steps": [
        {
          "t": "Stel hoe strikt het interval moet zijn: de <b>Min. interval voor een conflict</b> glijbalk in de zijbalk (3 minuten standaard). Hoe groter het is, hoe meer conflicten worden gevonden."
        },
        {
          "t": "Op het bord is het een rode ring rond een blok (de nieuwe interface heeft ook een “Conflicts” lijst aan de rechterkant met een “Resolve all” knop), op de grafiek — rode markeringen, en voor het hele netwerk — het tabblad “Problem areas”."
        },
        {
          "t": "Klik met de rechterkliek op een blok in conflict → “Conflict gevonden — suggestie”: de app geeft per hoeveel minuten de reis moet worden verschoven. Druk op <b>Apply</b>."
        },
        {
          "t": "Op het tabblad “Problem areas” druk op <b>Fix door </b> te verplaatsen op een stationskaart — de app verplaatst de latere treinen één voor één (elk met maximaal 20 minuten)."
        },
        {
          "t": "Controleer het resultaat op het bord. <code>Ctrl+Z</code>.",
          "n": "De auto-shift verplaatst elke reis op eigen kracht en lijnt de draaiketen niet af, dus controleer daarna de andere richting."
        }
      ]
    },
    "graph": {
      "title": "De treingrafiek",
      "lead": "De grafiek toont hoe treinen tussen twee stations reizen. Het helpt te zien waar treinen elkaar halen en waar de tussenpozen te lang of ongelijk zijn.",
      "steps": [
        {
          "t": "Open het tabblad <b>Train graph</b>. Ga naar station A en station B (in dezelfde richting, niet noodzakelijkerwijs buren) en druk op <b>Build graph</b>. De⇄ knop swapt A en B."
        },
        {
          "t": "Hoe te lezen: <b> verticale</b> — stations, <b> horizontale</b> — time. Elke lijn is een reis. Hoe steiger de lijn, hoe sneller de trein; een plat stuk is een stop op een station."
        },
        {
          "t": "In de zijbalk: <b> reverse trips</b>, <b> naburige routes</b> (die slechts een deel van de gekozen streep lopen), <b>conflicts</b>, <b>trein types</b>, <b> stations op de grafiek</b> en zoom. Onderaan de filters links kun je afzonderlijke lijnen tonen of verbergen."
        },
        {
          "t": "Een rode marker is een conflict. er zijn twee soorten: “station” (twee treinen op één platform te dichtbij) en “overtake” (lijnen van treinen in dezelfde richting kruisen tussen stations). <i>tegenovergestelde</i> Het overschrijden van treinen is normaal."
        },
        {
          "t": "Trek een lijn om een reis te verschuiven (de regels <code>Shift</code> en <code>Ctrl</code> zijn hetzelfde als op het bord)."
        }
      ]
    },
    "route": {
      "title": "Routes en route kaart",
      "lead": "Het tabblad “Routes” geeft een lijst van elke rij van de server.",
      "steps": [
        {
          "t": "Open de <b>Routes</b> tabblad. De lijst kan worden gezocht per naam, gefilterd per type en bron (echt / ontwerp) en gesorteerd door te klikken op een kolomheader. De kolom aan de rechterzijde zijn vertragingstatistieken; ze worden opgebouwd vanaf het moment dat de app wordt gestart."
        },
        {
          "t": "Klik op een rij om de route kaart te openen: stops (de⧉ -knop kopieert coördinaten), het treindiagram en het tijdschema."
        },
        {
          "t": "Hoe de tabel te lezen: een <b>column</b> is een trip, een <b>row</b> is een station. Een cel geeft de geplande tijd aan; de live-afwijking is in parenthèse; <b>!</b> is een conflict; streepjes betekenen een handmatige bewerking."
        },
        {
          "t": "Knappen in de opschrift: ☆ (een route en haar omgekeerde gaan naar favorieten als een paar), “Reverse route”, “Open de treingrafiek”, “Creëren van een ontwerp route op basis hiervan”, “Reset edits van deze route”."
        },
        {
          "t": "Om een tijdschema mee te nemen in het spel kopieer de <b>schedule formule</b> (de⧉ -knop). Het formaat is <code>D+X*I</code>: <b>D</b> is de eerste vertrektijd, <b>X</b> is hoeveel meer vertrekken, <b>I</b> is het interval. De tijd is altijd UTC, zoals de server verwacht.",
          "n": "Een met de hand verschoven reis wordt vermeld als een aparte lijn met zijn eigen tijd."
        }
      ]
    },
    "drafts": {
      "title": "Ontwerproute: een idee testen voordat het wordt gebouwd",
      "lead": "Een ontwerp route bestaat alleen binnen de app. Het neemt deel aan het bord, de grafiek en het conflict zoeken, zodat u vooraf kunt zien hoe een nieuwe lijn het netwerk zal beïnvloeden.",
      "steps": [
        {
          "t": "Druk op <b>+ Nieuwe ontwerp route</b> (de knop staat op verschillende tabbladen)."
        },
        {
          "t": "Vul de naam, nummer, kleur en type in."
        },
        {
          "t": "In het blok <b>Stops</b> begin met het typen van een stationsnaam en kies het uit de lijst. Voeg de stops toe in volgorde."
        },
        {
          "t": "Als u ook een <b>interval</b> (<code>HH:MM:SS</code>, bijvoorbeeld <code>02:00:00</code>) invoert, worden op die stap reizen voor de hele dag gegenereerd."
        },
        {
          "t": "Druk op <b>Save</b>. De route verschijnt in de lijst met de naam “draft”. Eenmalige reizen kunnen worden toegevoegd of verwijderd in de route kaart."
        },
        {
          "t": "Een snelkoppeling: in een echte route’ s kaart druk — Een ontwerp route op basis hiervan maken’  — ’ alle stops en beentjes worden gekopieerd, je kunt ze alleen aanpassen.",
          "n": "Om de lijn echt op te bouwen, gebruik de schemaformule van de kaart."
        }
      ]
    },
    "problems": {
      "title": "Problematische gebieden: een samenvatting van het hele netwerk",
      "lead": "Deze tabblad verzamelt wat aandacht nodig heeft: stations met conflicten en routes die te laat lopen.",
      "steps": [
        {
          "t": "Open de tabblad <b>Problem areas</b>. De schakelaar bovenaan beperkt de samenvatting tot het hele netwerk of alleen tot favorieten."
        },
        {
          "t": "Afdelingen: <b>conflicten per station</b>, <b>conflicten per route</b>, <b> — Vertragen nu — </b> en <b>de grootste gemiddelde vertraging</b>."
        },
        {
          "t": "Een klik op een station opent zijn bord, een klik op een route opent zijn kaart. Een station kaart heeft de <b>Fix door het verschuiven van de </b> knop (zie “Conflicts” )."
        },
        {
          "t": "De gegevens worden verzameld terwijl u werkt: de app analyseert stations in de achtergrond, zodat de samenvatting een paar minuten na de lancering voller wordt. De “Rescan” knop in de nieuwe interface start de analyse opnieuw."
        }
      ]
    },
    "favorites": {
      "title": "Favorieten: snelle toegang",
      "lead": "Stations en routes die je vaak nodig hebt, kunnen met één klik worden gefixeerd en geopend.",
      "steps": [
        {
          "t": "Klik op ☆ links van een naam in <b>Stations en lijnen</b>. <b>Favorieten</b> komen bovenaan."
        },
        {
          "t": "Favorieten staan in het zijmenu. Met × verwijder je een item."
        },
        {
          "t": "Een route wordt toegevoegd als een <b>pair</b> met de omgekeerde richting; het verwijderen van één verwijdert beide."
        },
        {
          "t": "Favorieten behoren tot een server: na het schakelen van servers worden alleen de stations getoond.",
          "n": "Kennisgevingen en “Probleemgebieden” kunnen alleen beperkt zijn tot favorieten."
        }
      ]
    },
    "notifications": {
      "title": "Kennisgevingen over conflicten en vertragingen",
      "lead": "De app kan je waarschuwen terwijl je bezig bent in een ander raam.",
      "steps": [
        {
          "t": "Open <b>Instellingen </b> → het blok <b>Mededelingen </b>."
        },
        {
          "t": "Schakel wat je nodig hebt aan: meldingen over nieuwe platformconflicten en nieuwe vertragingen."
        },
        {
          "t": "Om te voorkomen dat “Favorieten alleen” wordt ingeschakeld en om de pauze tussen meldingen in te stellen.",
          "n": "Als het systeem meldingen blokkeert, verschijnt er onder het blok — een aanwijzing om deze in de systeeminstellingen te laten plaatsvinden."
        }
      ]
    },
    "boards": {
      "title": "Redakteur: een afdrukbaar station tijdschema",
      "lead": "Het tabblad “Editor” → “Timetable” is een doek voor een afdrukbaar schema zoals die bij stops hangen: het schema wordt met een knop ingevoegd, de rest u zelf regelt.",
      "steps": [
        {
          "t": "Open de <b>Editor</b> en kies de <b>Timetable</b>-modus. Kies de bladgrootte (portret A4, landschap A4 of aangepaste) en de achtergrondkleur."
        },
        {
          "t": "Selecteer een station en klik op <b>Stationsdienstregeling invoegen</b>. Voor één lijn kies je de richting en voeg je de vertrektijden vanaf het eerste station in."
        },
        {
          "t": "De tabel afstemmen: <b>Columns</b> (arrival, vertrek, lijn, route kleur, bestemming, platform) → “Inserteren van kolommen”; <b>Filters</b>; aantal secties; lettergrootte; tijdsverschil; canvastaal."
        },
        {
          "t": "Voeg decoratie toe met de <b>Insert</b>-knoppen: tekst, vierkant, cirkel, driehoek, lijn, afbeelding, stationschema. Elk object kan worden getrokken, door de hoekhandleiding gedraaid (<code>Shift</code> — 45° stappen) en gewijzigd in het “Object” -paneel: kleur, uitlijning, lagen, groep (<code>Ctrl+G</code>), kopie (<code>Ctrl+D</code>), lijnstijl, opaciteit."
        },
        {
          "t": "Text: kies een lettertype uit de zoeklijst (★ voor favorieten); de “PC fonts” knop voegt die in uw systeem geïnstalleerd toe; dan grootte, gedrukte, afstemming."
        },
        {
          "t": "De — Fit sheet to table — knop past bij de bladgrootte."
        },
        {
          "t": "Als u klaar bent: <b>Export PNG</b> (1×, 2× of 4×), kopieer het op het clipboard, opslaan als een preset of maak een <b>share code</b> — tekst die u kunt sturen aan een vriend die het past via “Import code”.",
          "n": "Zoom het doek met <code>Ctrl</code> + wiel of de +/− knoppen. <code>Ctrl+Z</code> / <code>Ctrl+Y</code>."
        }
      ]
    },
    "scheme": {
      "title": "Netwerkkaart: teken een lijndiagram",
      "lead": "De kaarteditor maakt een nette lijndiagram van metro- of tramlijnen uit de servergegevens, laat je het dan met de hand poetsen en delen.",
      "steps": [
        {
          "t": "Open <b>Netwerkkaart</b> in het zijmenu. Met ＋ naast de keuzelijst voeg je kaarten met eigen instellingen toe."
        },
        {
          "t": "Druk op <b>Route types</b> en tik op wat te tekenen. Druk dan op <b>Build van MTR</b> — Stations en lijnen worden met echte coördinaten aangegeven."
        },
        {
          "t": "Als de kaart al bestaat, wordt voor een heropbouw in de app aangegeven wat er wordt toegevoegd, verwijderd of omgedoopt."
        },
        {
          "t": "Poets het resultaat met de instrumenten aan de linkerkant (knoppen tonen hun hotkeys): <code>V</code> selecteren, <code>L</code> lijn, <code>S</code> station, <code>T</code> transfer, <code>R</code>/<code>O</code>/<code>D</code> vormen, <code>A</code> tekst, <code>I</code> icoon. Draag stations en knopen; een dubbele klik op een lijn voegt een punt toe; slepen op lege ruimte selecteert met een frame."
        },
        {
          "t": "Selecteer een station en orden de lijnen per zijde met ↑ en ↓ in het rechterpaneel. Je kunt lijnnummers bij eindstations verslepen. Klik op de legenda om de regels en kleuren te bewerken."
        },
        {
          "t": "Zet <b> live data</b> in om rode ringen te zien op stations met conflicten en pulsen op late lijnen op de kaart."
        },
        {
          "t": "De deelnemende <b>Deel</b> knop aanbiedingen om een enkele te slaan <b>HTML-bestand</b> (opent voor iedereen, offline) of om de kaart te openen <b>in een browser</b> Waar het zich verfriss. <b>Uitvoeren van PNG/SVG</b> geeft een beeld en <b>Op het tijdschema</b> De kaart staat op het afdrukbare schema.",
          "n": "Het is niet goed. <code>Ctrl+Z</code>De⤢ -knop past de kaart bij het scherm."
        }
      ]
    },
    "settings": {
      "title": "Instellingen: taal, tijd, uiterlijk, updates",
      "lead": "De instellingen worden automatisch opgeslagen en overleven een herstart.",
      "steps": [
        {
          "t": "<b>Taal</b>“Auto” volgt de systeemtaal; RU, EN, DE, FR, PL, PT en CS zijn beschikbaar. <b>Tijdzone</b>: alle tijden worden tegelijkertijd opnieuw berekend, terwijl de server ze zelf opslaat in UTC."
        },
        {
          "t": "<b>MTR Servers</b> is de lijst met adressen (zie “Quick start” )."
        },
        {
          "t": "<b> Route markers</b>: kies voor elk type (trein, tram, bus...) de vorm van het badge en wat er in zit — een nummer, een icoon of niets."
        },
        {
          "t": "Via het <b>zijmenu</b> open je het stationsbord, de treingrafiek, de editors en de instellingen. De knop bovenaan klapt het menu in."
        },
        {
          "t": "<b> Updates</b>: de app controleert zelf of er nieuwe versies zijn; “Receive beta versions” geeft eerder nieuwe dingen, maar met mogelijke bugs. De “Check for updates” knop doet een controle handmatig."
        },
        {
          "t": "<b>Diagnostics</b> → “Bug-report file” bewaart een tekstbestand met de versie, de serversituatie en recente fouten. Het bevat geen wachtwoorden of persoonlijke gegevens — voeg het vrij aan een bug-rapport."
        }
      ]
    },
    "trouble": {
      "title": "Als er iets niet werkt",
      "lead": "Gewone situaties en wat er te doen is.",
      "steps": [
        {
          "t": "<b> “Geen verbinding met MTR”.</b> Controleer of de server werkt, het juiste adres is geselecteerd in Instellingen en de webkaart is ingeschakeld op de server (de kaart moet op dat adres in een browser worden geopend)."
        },
        {
          "t": "<b> De stationslijst is leeg. </b> Wacht een paar seconden na de lancering of een serverschakeling — de gegevens worden nog steeds geladen."
        },
        {
          "t": "<b>De tijden lijken verkeerd. </b> Controleer de tijdzone in Instellingen: de systeemzone wordt standaard gebruikt."
        },
        {
          "t": "<b> De vertragingen zijn niet zichtbaar. </b> Ze komen met de live data. Als de server niet lang heeft geantwoord, laat de app een oude snapshot zien en verbergt de’ live’ afwijking."
        },
        {
          "t": "<b> Bewerkingen verdwenen. </b> Bewerkingen en favorieten worden per server opgeslagen; zorg ervoor dat dezelfde server wordt geselecteerd waar je ze hebt gemaakt."
        },
        {
          "t": "<b>Niets heeft geholpen. </b> Bewaar het “Bug-rapportbestand” (Instellingen → Diagnostics) en stuur het via de “Support” -knop."
        }
      ]
    },
    "keys": {
      "title": "Cheat sheet: muis en hotkeys",
      "lead": "De meest nuttige combinaties op het bord en de grafiek.",
      "steps": [
        {
          "t": "Houd dit in gedachten:",
          "n": "De redacteur heeft zijn eigen sleutels: <code>Ctrl+G</code> groep, <code>Ctrl+D</code> duplicate, <code>Del</code> delete; op de netwerkkaart de tool letters <code>V L S T R O D A I</code>."
        }
      ]
    }
  },
  "fig": {
    "MTR Servers": "MTR-servers",
    "MTR online": "MTR online",
    "Settings: server list": "Instellingen: serverlijst",
    "+ New draft route": "+ Nieuwe routeproject",
    "Station search with suggestions": "Op zoek naar stations met suggesties",
    "now": "- Ja .",
    "conflict": "Conflict",
    "late": "laat",
    "early": "vroeg",
    "platform moved": "platform verplaatst",
    "edited by hand": "handbewerkte",
    "Board of station Alpha": "Bestuur van station Alpha",
    "Red ring": "Rode ring",
    "conflict: too close to another train": "conflict: te dicht bij een andere trein",
    "Amber": "Amber",
    "the train is late": "De trein is te laat.",
    "Mint": "Munt",
    "arrives ahead of schedule": "komt eerder dan gepland",
    "Blue": "Blauw",
    "platform changed by hand": "platform met de hand veranderd",
    "Yellow dashes": "Geel strepen",
    "you moved the time": "Je hebt de tijd verplaatst.",
    "What the rings mean": "Wat de ringen betekenen",
    "min": "min.",
    "↳ the reverse-direction trip (turnaround chain) moves along": "↳ de omgekeerde richting van de reis (omkeerde keten) beweegt zich langs",
    "all trips": "alle reizen",
    "platform": "platform",
    "undo": "niet doen",
    "Ctrl+click": "Ctrl+click",
    "chain": "ketting",
    "Dragging a train block": "Een treinblok trekken",
    "Conflict found — suggestion:": "Conflict gevonden suggestie:",
    "Shift L3 by 4 min": "Schicht L3 bij 4 min",
    "Apply": "Toepassing",
    "Highlight turnaround chain": "Verwijder de omloopketen",
    "↩ Reset route edits": "↩ Retoutroutbewerkingen",
    "Open route card": "Open route kaart",
    "Context menu of a block": "Contextmenu van een blok",
    "Min. interval for a conflict": "Minimaal interval voor een conflict",
    "3 min": "3 minuten",
    "Platforms": "Plattformen",
    "Routes": "Routes",
    "Sidebar filters": "Sidebarfilters",
    "Overtake: L3 catches up with R1": "Overname: L3 komt op de hoogte van R1",
    "Tip: move R1 3 min earlier": "Tip: R1 3 minuten eerder verplaatsen",
    "Train graph Alpha — Delta": "Treingrafiek Alpha — Delta",
    "Reverse": "Inversie",
    "Graph": "Grafiek",
    "Draft from this": "Ontwerp van deze",
    "Reset edits": "Herstelbewerkingen",
    "“!” conflict · dashes — manual edit · (+2) — live delay, min": "“!” conflict · streepjes — handmatige bewerking · (+2) — live vertraging, min",
    "Route card": "Routekaart",
    "Name": "Naam",
    "Number": "Nummers",
    "Color": "Kleur",
    "Type": "Type",
    "Departure": "Vertrek",
    "Interval": "Interval",
    "Stops": "Stopt",
    "Add a station…": "Voeg een station toe...",
    "Save": "Slaan .",
    "Cancel": "Afzeggen",
    "Draft route form": "Ontwerp van routeformulier",
    "Whole network": "Geheel netwerk",
    "Favorites": "Gefavoriete",
    "Conflicts by station": "Conflicten per station",
    "Delayed now": "Vertragen .",
    "Largest average delay": "Grotste gemiddelde vertraging",
    "Fix by shifting": "Fix door te verschuiven",
    "The “Problem areas” tab": "Het tabblad “Probleemgebieden”",
    "Quick-access bar: click to open, × to remove": "Quick-access bar: klik om te openen, × om te verwijderen",
    "Notifications": "Kennisgevingen",
    "New platform conflicts": "Nieuwe platformconflicten",
    "New delays": "Nieuwe vertragingen",
    "Delay threshold": "Vertraagingsdrempel",
    "Favorites only": "Alleen favorieten.",
    "Notification settings": "Instellingen voor kennisgevingen",
    "Insert · Object · Text": "Invoeg · Object · Tekst",
    "Departures": "Vertrekken",
    "Insert station schedule": "Voer het stationsschema in",
    "Editor: printable station timetable": "Redakteur: tijdschema van de drukbare stations",
    "Build from MTR": "Gebouwen van MTR",
    "Export PNG": "Export PNG",
    "Share": "Deel",
    "Properties": "Eigenschappen",
    "Network map (made-up)": "Netwerkkaart (opgemaakt)",
    "Share the map": "Deel de kaart",
    "HTML file": "HTML-bestand",
    "One file: opens anywhere, even offline.": "Een bestand: open overal, zelfs offline.",
    "Save HTML file": "Bewaar HTML-bestand",
    "In a browser": "In een browser",
    "While the app runs, the tab refreshes itself.": "Terwijl de app loopt, vernieuwt het tabblad zichzelf.",
    "Open in browser": "Open in de browser",
    "The Share dialog": "De dialoog Deel",
    "Route markers": "Routemarkeringen",
    "Shape and content are set separately for each route type": "De vorm en de inhoud zijn voor elk routetype afzonderlijk ingesteld.",
    "Route marker shapes": "Route marker vormen",
    "Language": "Taal",
    "Time zone": "Tijdzone",
    "Interface": "Interface",
    "☐ new look": "☐ nieuw uiterlijk",
    "Updates": "Updates",
    "☐ beta builds": "☐ beta-builds",
    "Diagnostics": "Diagnostiek",
    "bug-report file": "bug-rapportbestand",
    "The Settings tab": "Het tabblad Instellingen",
    "zoom the board and graph": "Zoom het bord en grafiek",
    "shift all trips of a route": "alle reizen van een route verschuiven",
    "other platform": "ander platform",
    "highlight turnaround chain": "highlight turnaround-keten",
    "clear highlight / selection": "duidelijke highlight / selectie",
    "undo / redo": "herstellen",
    "en": "in:",
    "Hotkeys": "Hotkeys"
  }
});

window.Guide.addLang("zh", {
  "ui": {
    "hint": "对于初学者来说,一步步的指南:选择一个主题,打开它,然后按顺序执行步骤.",
    "search": "找一个指南.",
    "none": "没有发现,再试一下.",
    "steps": "步骤",
    "min": "分钟",
    "level": [
      "开始者",
      "间接",
      "高级"
    ],
    "tip": "提示",
    "warn": "重要",
    "startHere": "从这里开始.",
    "order": "建议的顺序:「快速开始」→「阅读板」→「移动旅行」→「冲突」."
  },
  "g": {
    "magic": {
      "title": "MAGIC MTR: 地图、到站信息和账号绑定",
      "lead": "如果 Minecraft 服务器安装了 MAGIC MTR，应用可以显示地理地图、更多到站信息以及车辆段和列车数据。",
      "steps": [
        {
          "t": "选择 MTR 服务器，然后在<b>设置 → MAGIC MTR</b>中确认面板地址。默认使用同一主机的 <code>8088</code> 端口。如面板使用其他地址，请向管理员索取。"
        },
        {
          "t": "打开<b>地理地图</b>。如需单独标签页，请选择“在浏览器中打开”。普通到站信息下方是<b>接下来的24小时</b>。如果服务器提供相关数据，线路详情还会显示车辆段和列车信息。"
        },
        {
          "t": "无需登录即可查看公开数据。如要绑定账号，请在同一服务器的游戏中执行 <code>/magic auth</code>，然后在<b>设置 → MAGIC MTR</b>中输入六位验证码。在此可查看地图编辑权限，也可以解除绑定。"
        }
      ]
    },
    "start": {
      "title": "快速启动:连接并打开您的第一个时间表",
      "lead": "你需要一个 Minecraft 服务器,Minecraft 运输铁路模特和其网络地图启用.应用程序从来没有改变游戏中的任何东西.它只读取数据并以更简单的方式显示它.",
      "steps": [
        {
          "t": "如果服务器运行在您自己的计算机上,该地址已经在列表中: <code>http://localhost:8888</code>为了另一个服务器,请管理员查看地图地址. <code>http://address:port</code>."
        },
        {
          "t": "打开<b>Settings</b> tab → <b>MTR Servers</b> 区块. 输入地址,按<b>+</b>,然后在上面的下拉窗口中选择服务器.",
          "n": "地址:8888总是存在,不能删除. <b>−</b>按』将从列表中删除选定的地址."
        },
        {
          "t": "当状态线显示<b>MTR在线</b>时,站点和路线被加载;之后,应用程序自动更新数据.",
          "n": "如果它说\"没有连接到MTR』\",请参阅指南."
        },
        {
          "t": "打开<b>站时间表</b>页,开始输入站名."
        },
        {
          "t": "完成 —  站点板在字段下面出现."
        }
      ]
    },
    "board": {
      "title": "阅读站板",
      "lead": "板上显示每一天到达车站的每一列火车,按平台排序.",
      "steps": [
        {
          "t": "在搜索字段中选择一个站点. 旁边的 ☆ 将其添加到最喜欢的."
        },
        {
          "t": "<b>row</b>是一个平台,<b>水平轴</b>是从00:00到24:00 (在您的时间区) 的日间时间.<b>block</b>是一条火车:路线颜色,号码和抵达时间."
        },
        {
          "t": "一个街区周围的环节告诉了旅行的状况:"
        },
        {
          "t": "按一键打开旅行卡,按一键打开路线名称打开路线卡."
        },
        {
          "t": "左侧 —  有平台,路线和火车类型的过 —  器. 通过<b>+</b>/<b>−</b>按 —  或<code>Ctrl</code>+鼠标轮来缩小板块. —  重置过 —  器 —  带来了一切."
        },
        {
          "t": " —  即将到达的列车列表列出了最近的列车,并自动更新.搜索领域的绿色点意味着现场自动更新已启动.",
          "n": "「+2」在时间旁边是服务器报告的现场延迟:列车迟到几分钟."
        }
      ]
    },
    "edit": {
      "title": "手动移动旅行 (拖放)",
      "lead": "如果火车相互阻』,您可以拖着旅行,即时看到结果. 编辑只在应用程序内部. 游戏没有改变. 时间表公式 (见路线和路线卡) 帮助将结果带入游戏中.",
      "steps": [
        {
          "t": "按左鼠标按 —  ,把它拉到左或右.时间变化,块变得黄色和 —  纹,意思是手动编辑 —  .在拖动时,你会看到分钟的转变."
        },
        {
          "t": "轮回是为您处理的.到达终端的火车回头 —  ,这是一个轮回链 —  .当您移动一次旅行时,整个链接链接与它一起移动,否则时间表会漂移.看到链接使用<code>Ctrl</code>+点击一个区块;<code>Esc</code>清除了亮点."
        },
        {
          "t": "<code>Shift</code>+拖动转移 <b>所有</b>行程一次 (反向方向也是如此)."
        },
        {
          "t": "<code>Alt</code>+拉上或下,将火车转向另一个平台."
        },
        {
          "t": "<code>Ctrl+Z</code>取消, <code>Ctrl+Y</code>重复. —  重置手动编辑 —  侧边 —  按 —  删除每一个转移,而在路线卡中的 —  重置修改这个路线只清除了这个路线."
        },
        {
          "t": "一个区块的右键打开快速行动菜单:接受冲突建议,突出链,重置路线』的编辑.",
          "n": "在列车图上,同样运行."
        }
      ]
    },
    "conflicts": {
      "title": "冲突:如何找到和解决它们",
      "lead": "冲突是两个在同一平台上过于接近 (或物理上重叠) 的火车.",
      "steps": [
        {
          "t": "设定要多严格: <b>冲突的最小间隔</b> 在侧边条中滑动器 (默认3分钟). 它越大,就越多的冲突."
        },
        {
          "t": "发现问题.在板上,它是一个块周围的红色环 (新界面也有一个「冲突」列表右边,「解决所有」按 —  ),在图表上 —  红色标记,以及整个网络上「问题区」."
        },
        {
          "t": "「冲突发现 —  建议」:应用程序指数是多少分钟移动旅行. 点击<b>Apply</b>."
        },
        {
          "t": "在\"问题区\"页面上按下 <b>通过转换来修复</b> 在站卡上,应用程序将后来的列车一个接一个移动 (每列车最长20分钟)."
        },
        {
          "t": "在板上查看结果.不喜欢. <code>Ctrl+Z</code>.",
          "n": "自动转换将每一次旅行自动移动,并不会对齐转换链,"
        }
      ]
    },
    "graph": {
      "title": "列车图",
      "lead": "图表显示了火车在两个站点之间如何运行. 它有助于看到火车在哪里赶上彼此,以及间隔在哪里太长或不均 —  .",
      "steps": [
        {
          "t": "打开<b>Train图</b> 标签.输入站 A 和站 B (在同一方向,不一定是邻近) 并按<b>Build graph</b>.⇄ 按⇄ 切换A 和 B."
        },
        {
          "t": "如何阅读: <b>垂直</b> —  站, <b>水平</b> —  时间. 每条线是一次旅行. 线越 —  ,火车越快; 一块平面是站点的停车场."
        },
        {
          "t": "在侧边条中: <b>反行</b>, <b>邻近路线</b> (仅运行选择的部分路线), <b>冲突</b>, <b>列车类型</b>, <b>站在图表</b>和放大. 用左侧筛选区底部的按钮显示或隐藏单条线路。"
        },
        {
          "t": "红色标记是一个冲突.有两种:「站」(两个火车在一个平台上过于接近) 和「过车」(同一方向的火车线在火车站之间交叉).将其移动以获取问题和建议. <i>相反</i>火车的线路交叉是完全正常的."
        },
        {
          "t": "拖动一条线,转换一条行程 (<code>Shift</code>和<code>Ctrl</code>规则与板上的相同).单击一条线开启了行程.薄连接器显示了转折:一条行程结束,另一条开始."
        }
      ]
    },
    "route": {
      "title": "路线和路线卡",
      "lead": "「路线」标签列出服务器的每一行. 从那里,您打开卡:一个路线的全日制时间表.",
      "steps": [
        {
          "t": "打开<b>Routes</b> 页面. 列表可以按名字搜索,按类型和来源 (真实/草案) 过 —  ,并通过点击列头来排序.右边的列表是延迟统计数据;它们从应用程序启动时就积累."
        },
        {
          "t": "单击一行,打开路线卡:停车 (⧉ 按⧉ 复制坐标),列车包括图表和时间表."
        },
        {
          "t": "如何读取表:<b>列</b>是一次旅行,<b>row</b>是站点.一个电池显示计划时间;直播偏差在括号中;<b>!</b>是冲突;图标意味着手动编辑.延迟仅显示列车尚未到达的站点."
        },
        {
          "t": "标题中的按 —  : ☆ (一条路线和其反路线作为一对进入最喜欢的路线), —  反路线 —  , —  打开火车图 —  , —  基于此创建一条路线草案 —  , —  重新设置此路线的编辑 —  ."
        },
        {
          "t": "为了将时间表带入游戏中,复制<b>时间表公式</b> (⧉ 按⧉ ).格式是<code>D+X*I</code>:<b>D</b>是第一次出发时间,<b>X</b>是更多的出发时间,<b>I</b>是间隔.时间总是UTC,如服务器预期.",
          "n": "手动移动的行程列出为一个独立的行列,"
        }
      ]
    },
    "drafts": {
      "title": "草稿路线:在构建之前测试一个想法",
      "lead": "一个草稿路线只存在于应用程序内部. 它参与了板块,图形和冲突搜索,所以您可以预先看到新线如何影响网络.",
      "steps": [
        {
          "t": "按<b>+新草案路线</b> (按 —  在几个页面上),打开表格."
        },
        {
          "t": "填写名字,号码,颜色和类型."
        },
        {
          "t": "在<b>Stops</b>区块中,开始输入一个站名,从列表中选择它. 按顺序添加站点. 停留时间和脚时间是自动建议的,可以编辑."
        },
        {
          "t": "如果您也输入<b>interval</b> (<code>HH:MM:SS</code>,例如<code>02:00:00</code>),则在该步骤中生成整个日的行程."
        },
        {
          "t": "按<b>Save</b>. 路线在标记为「草案」的列表中显示.单次旅行可以在路线卡中添加或删除."
        },
        {
          "t": "一个快捷途径:在真实的路线』卡中按「创建一个基于此的路线草案」 —  所有停车时间和脚时间都会复制,只需调整它们.",
          "n": "选项路线不会进入游戏."
        }
      ]
    },
    "problems": {
      "title": "问题领域:整个网络的总结",
      "lead": "这 tab 收集需要注意的内容:冲突的站点和延迟路线.",
      "steps": [
        {
          "t": "打开<b>问题区</b> 标签. 上面的开关将总结限制在整个网络或仅限于最喜欢的."
        },
        {
          "t": "部分: <b>站</b>, <b>路线</b>, <b> —  延误现在</b>和 <b>最大平均延误</b> 路线及其反向被显示为一个卡片"
        },
        {
          "t": "一个站点上的点击打开其板块,一个路线上的点击打开其卡.一个站点卡有<b>Fix通过移动</b>按 —  (见 —  冲突 —  )."
        },
        {
          "t": "在您工作期间,数据会积累:应用程序在背景中分析站点,因此启动后几分钟的总结变得更完整. 新界面中的 —  Rescan —  按 —  重新启动了分析."
        }
      ]
    },
    "favorites": {
      "title": "最喜欢的:快速访问",
      "lead": "您经常需要的站点和路线可以在一点点击中 —  定并打开.",
      "steps": [
        {
          "t": "在<b>车站和线路</b>列表中点击名称左侧的 ☆。<b>收藏项</b>会排在前面。"
        },
        {
          "t": "可在侧边菜单打开收藏项。点击 × 移除该项。"
        },
        {
          "t": "一条路线被添加为<b>pair</b>与其反向方向;删除一条路线将删除两条路线."
        },
        {
          "t": "首选属于服务器:在切换服务器后,只显示其站点.",
          "n": "通知和「问题区域」只能限于受欢迎者."
        }
      ]
    },
    "notifications": {
      "title": "关于冲突和延迟的通知",
      "lead": "在另一个窗口里,应用程序可以警告你.",
      "steps": [
        {
          "t": "打开<b>设置</b> → <b>通知</b>区块."
        },
        {
          "t": "切换您需要的东西:关于新平台冲突和新延误的通知."
        },
        {
          "t": "为了避免噪音开关,「只启动喜好」, 并设置通知之间的暂停.",
          "n": "如果系统阻止通知,则在区块下出现一个提示 —  允许在系统设置中."
        }
      ]
    },
    "boards": {
      "title": "编辑器:可打印的站时间表",
      "lead": " —  编辑器 —  标签 → —  时间表 —  是可以打印的时间表的画布,就像在停车站挂的时间表一样:时间表是用按 —  插入的,其余的时间表是你自己安排的.",
      "steps": [
        {
          "t": "打开<b>Editor</b>,选择<b>Timetable</b>模式. 选择页面尺寸 (A4肖像,A4风景或定制) 和背景颜色."
        },
        {
          "t": "选择车站并点击<b>插入车站时刻表</b>。如需单条线路的时刻表，选择方向后插入首站发车时刻。"
        },
        {
          "t": "调整表: <b>Columns</b> (到达,出发,线,路线颜色,目的地,平台) →「插入列」; <b>Filters</b>;部分数量;字体大小;时间间隔;帆布语言."
        },
        {
          "t": "添加装饰用<b>Insert</b>按 —  :文本,方形,圆,三角形,线,图像,站点图案.每个对象可以被拖拉,通过角柄 (<code>Shift</code> —  45°步骤) 旋转,并在 —  对象 —  面板中更改:颜色,排列,层次,组 (<code>Ctrl+G</code>),副本 (<code>Ctrl+D</code>),线式, —  度."
        },
        {
          "t": "文字:从可搜索的列表中选择一个字体 (★是最喜欢的); —  PC字体 —  按 —  添加了系统中安装的字体;然后大小,大 bold,排列."
        },
        {
          "t": "桌面细胞可以手动编辑 —  您的编辑保持和存活桌面重建."
        },
        {
          "t": "完成后:<b>Export PNG</b> (1×,2×或4×),复制到剪辑板上,保存为预设或创建一个<b>share代码</b> —  文本,您可以通过「进口代码」发送给一个朋友.",
          "n": "用<code>Ctrl</code>+轮或+/−按 —  放大 —  布,用<code>Ctrl+Z</code>/<code>Ctrl+Y</code>删除和重复."
        }
      ]
    },
    "scheme": {
      "title": "网络地图:绘制线图",
      "lead": "根据服务器数据,地图编辑器构建了地铁或电车线路的清洁线路图,",
      "steps": [
        {
          "t": "在侧边菜单打开<b>线路图</b>。使用图表列表旁的 ＋ 按钮添加具有独立设置的线路图。"
        },
        {
          "t": "按<b>路径类型</b>点击,然后点击该图纸.然后按<b>从MTR</b> —  构建站点和线路由真坐标列出."
        },
        {
          "t": "如果地图已经存在,在重建之前,应用程序显示将添加,删除或更名."
        },
        {
          "t": "用左侧的工具 (按 —  显示它们的热键) 抛光结果: <code>V</code>选择, <code>L</code> 线, <code>S</code> 站, <code>T</code> 转移, <code>R</code>/<code>O</code>/<code>D</code> 形状, <code>A</code> 文本, <code>I</code> 图标.拖动站点和节点;在线上的双击添加一个点;在空格上拖动,用框架选择空格."
        },
        {
          "t": "选择车站，在右侧面板用 ↑ 和 ↓ 分别调整各侧线路的顺序。终点站的线路编号可以拖动。点击图例可编辑条目和颜色。"
        },
        {
          "t": "切换<b>直播数据</b>看到冲突的站点上的红色环节,"
        },
        {
          "t": "分享: <b>分享</b> 按 —  提供保存单个 <b>HTML文件</b> (可以打开任何人都在线) 或打开地图 <b>在浏览器中</b> 在那里,它自新. <b>出口 PNG/SVG</b> 给出了一个图像, <b>时间表</b> 将地图放入可打印的时间表中.",
          "n": "删除是<code>Ctrl+Z</code>,也适用于MTR⤢ 的整体⤢ 构建."
        }
      ]
    },
    "settings": {
      "title": "设置:语言,时间,外观,更新",
      "lead": "设置将自动保存,并通过重启.",
      "steps": [
        {
          "t": "<b>语言</b>:「Auto」遵循系统语言; RU, EN, DE, FR, PL, PT 和 CS 可用. <b>时间区</b>:所有时间都一次重新计算,而服务器本身存储它们在UTC."
        },
        {
          "t": "<b>MTR Servers</b>是地址列表 (参见「快启动」)."
        },
        {
          "t": "<b>路线标记</b>:对于每个类型 (火车,电车,公交车...) 选择标志的形状和内面的内容 —  一个数字,一个图标或什么都没有.标记出现在列表,卡片和板上."
        },
        {
          "t": "从<b>侧边菜单</b>打开车站时刻表、列车运行图、编辑器和设置。顶部按钮可以折叠菜单。"
        },
        {
          "t": "<b>更新</b>:应用程序本身检查新版本; —  收录beta版本 —  提供了更早的新东西,但可能存在错误. —  检查更新 —  按 —  手动检查."
        },
        {
          "t": "<b>诊断</b> → —  bug-report文件 —  保存版本,服务器状态和最近的错误的文本文件.它没有密码或个人数据."
        }
      ]
    },
    "trouble": {
      "title": "如果有什么不起作用",
      "lead": "常见的情况以及如何处理它们.",
      "steps": [
        {
          "t": "<b>「没有连接到MTR」.</b> 检查服务器运行,设置中选择了正确的地址,并且在服务器上启用了网页地图 (该地图必须在该地址的浏览器中打开)."
        },
        {
          "t": "<b> 站点列表是空的.</b> 启动或服务器开关后等几秒钟"
        },
        {
          "t": "<b> 时间看起来错误.</b> 在设置中检查时间区:系统区默认使用.图表从当地午夜到午夜运行."
        },
        {
          "t": "<b>Delays不可见.</b>它们带有现场数据.如果服务器没有响应很长时间,应用程序会显示一个旧的快照并隐藏了』live』偏差."
        },
        {
          "t": "<b> 编辑失踪.</b> 编辑和喜欢的内容按服务器存储;请确保您制作的服务器是相同的."
        },
        {
          "t": "<b> 没有任何帮助.</b> 保存 bug 报告文件「(设置 → 诊断) 并通过」支持「按」发送."
        }
      ]
    },
    "keys": {
      "title": "欺骗表:鼠标和热键",
      "lead": "在图表和图表上最有用的组合.",
      "steps": [
        {
          "t": "记住这些:",
          "n": "编辑器有自己的密钥:<code>Ctrl+G</code>组,<code>Ctrl+D</code>复制,<code>Del</code>删除;在网络地图上,工具字母是<code>V L S T R O D A I</code>."
        }
      ]
    }
  },
  "fig": {
    "MTR Servers": "MTR 服务器",
    "MTR online": "在线MTR",
    "Settings: server list": "设置:服务器列表",
    "+ New draft route": "+ 新的路线草案",
    "Station search with suggestions": "站点搜索与建议",
    "now": "现在",
    "conflict": "冲突",
    "late": "迟到",
    "early": "早期",
    "platform moved": "移动平台",
    "edited by hand": "手动编辑",
    "Board of station Alpha": "阿尔法站板",
    "Red ring": "红色戒指",
    "conflict: too close to another train": "冲突:离另一个火车太近",
    "Amber": " —  珀",
    "the train is late": "列车迟到了",
    "Mint": "薄荷",
    "arrives ahead of schedule": "提前抵达",
    "Blue": "蓝色",
    "platform changed by hand": "手动改变平台",
    "Yellow dashes": "黄色点",
    "you moved the time": "你移动了时间",
    "What the rings mean": "戒指的含义",
    "min": "分钟",
    "↳ the reverse-direction trip (turnaround chain) moves along": "↳ 逆向行程 (轮回链) 沿着",
    "all trips": "所有的旅行",
    "platform": "平台",
    "undo": "取消",
    "Ctrl+click": "Ctrl+click",
    "chain": "连锁",
    "Dragging a train block": "拖着一个火车块",
    "Conflict found — suggestion:": "冲突发现了 —  建议:",
    "Shift L3 by 4 min": "转变 L3 4 分钟",
    "Apply": "应用",
    "Highlight turnaround chain": "突出转换链",
    "↩ Reset route edits": "↩ 重新设置路线编辑",
    "Open route card": "开放路线卡",
    "Context menu of a block": "区块的文本菜单",
    "Min. interval for a conflict": "冲突的最小间隔",
    "3 min": "3 分钟",
    "Platforms": "平台",
    "Routes": "航线",
    "Sidebar filters": "侧行过 —  器",
    "Overtake: L3 catches up with R1": "过度摄入:L3追赶R1",
    "Tip: move R1 3 min earlier": "提示:更早移动R13分钟",
    "Train graph Alpha — Delta": "列车图 Alpha —  达尔塔",
    "Reverse": "逆转",
    "Graph": "图表",
    "Draft from this": "这项草案",
    "Reset edits": "重新设置编辑",
    "“!” conflict · dashes — manual edit · (+2) — live delay, min": "「!」冲突 · 条纹 —  手动编辑 · (+2) —  直播延迟,min",
    "Route card": "路线卡",
    "Name": "名称",
    "Number": "号码",
    "Color": "颜色",
    "Type": "类型",
    "Departure": "离开",
    "Interval": "间隔",
    "Stops": "停止",
    "Add a station…": "增加一个站...",
    "Save": "保存",
    "Cancel": "取消",
    "Draft route form": "路线表格草案",
    "Whole network": "整个网络",
    "Favorites": "最喜欢的",
    "Conflicts by station": "根据站点的冲突",
    "Delayed now": "现在晚了.",
    "Largest average delay": "最大的平均延迟",
    "Fix by shifting": "通过转换来修复",
    "The “Problem areas” tab": "「问题区域」",
    "Quick-access bar: click to open, × to remove": "快速访问条:点击打开, ×删除",
    "Notifications": "通知",
    "New platform conflicts": "新平台冲突",
    "New delays": "新的延迟",
    "Delay threshold": "延迟门 — ",
    "Favorites only": "只有最喜欢的",
    "Notification settings": "通知设置",
    "Insert · Object · Text": "插入 · 对象 · 文本",
    "Departures": "离开",
    "Insert station schedule": "输入站程",
    "Editor: printable station timetable": "编辑:可打印站时间表",
    "Build from MTR": "从MTR构建",
    "Export PNG": "输出 PNG",
    "Share": "分享",
    "Properties": "产品",
    "Network map (made-up)": "网络地图 (编制)",
    "Share the map": "分享地图",
    "HTML file": "HTML文件",
    "One file: opens anywhere, even offline.": "一个文件:可以在任何地方打开,即使是离线.",
    "Save HTML file": "保存HTML文件",
    "In a browser": "在浏览器中",
    "While the app runs, the tab refreshes itself.": "在应用程序运行时,",
    "Open in browser": "在浏览器中打开",
    "The Share dialog": "分享对话框",
    "Route markers": "路线标记",
    "Shape and content are set separately for each route type": "每条路线类型的形状和内容均单独设置",
    "Route marker shapes": "路线标记形状",
    "Language": "语言",
    "Time zone": "时间区",
    "Interface": "接口",
    "☐ new look": "☐新的外观",
    "Updates": "更新",
    "☐ beta builds": "☐ 贝塔构建",
    "Diagnostics": "诊断",
    "bug-report file": "错误报告文件",
    "The Settings tab": "设置选项",
    "zoom the board and graph": "缩小板和图表",
    "shift all trips of a route": "转换路线的所有行程",
    "other platform": "其他平台",
    "highlight turnaround chain": "亮点转换链",
    "clear highlight / selection": "清晰的亮点/选择",
    "undo / redo": "取消/重复",
    "en": "的",
    "Hotkeys": "热钥匙"
  }
});

window.Guide.addLang("ko", {
  "ui": {
    "hint": "초보자를 위한 단계별 가이드: 주제 하나를 선택하고 열고 순서대로 단계를 따르십시오. 모든 그림은 거짓된 데이터를 사용합니다.",
    "search": "가이드를 찾아...",
    "none": "아무것도 발견되지 않았어",
    "steps": "단계",
    "min": "분",
    "level": [
      "초보자",
      "중간",
      "고급"
    ],
    "tip": "팁",
    "warn": "중요함",
    "startHere": "여기서 시작해",
    "order": "제안 순서: “快开始” → “阅读板” → “旅行” → “冲突”. 나머지는 필요에 따라."
  },
  "g": {
    "magic": {
      "title": "MAGIC MTR: 지도, 도착 정보 및 계정 연결",
      "lead": "Minecraft 서버에 MAGIC MTR이 설치되어 있으면 지리 지도, 추가 도착 정보, 차량기지와 열차 데이터를 볼 수 있습니다.",
      "steps": [
        {
          "t": "MTR 서버를 선택하고 <b>설정 → MAGIC MTR</b>에서 대시보드 주소를 확인하세요. 기본값은 같은 호스트의 <code>8088</code> 포트입니다. 다른 주소를 사용한다면 관리자에게 문의하세요."
        },
        {
          "t": "<b>지리 지도</b>를 여세요. 별도 탭이 필요하면 ‘브라우저에서 열기’를 선택하세요. 일반 도착 정보 아래에 <b>다음 24시간</b>이 표시됩니다. 노선 카드에는 서버에서 제공하는 차량기지와 열차 정보가 표시됩니다."
        },
        {
          "t": "공개 데이터는 로그인 없이 볼 수 있습니다. 계정을 연결하려면 같은 서버에서 게임 명령어 <code>/magic auth</code>를 실행하고 <b>설정 → MAGIC MTR</b>에 6자리 코드를 입력하세요. 여기에서 지도 편집 권한을 확인하거나 계정 연결을 해제할 수 있습니다."
        }
      ]
    },
    "start": {
      "title": "빠른 시작: 연결하고 첫 번째 일정을 열",
      "lead": "마인크래프트 트랜지트 철도 모드와 웹맵이 활성화된 마인크래프트 서버가 필요합니다. 앱은 게임에서 아무것도 변경하지 않습니다.",
      "steps": [
        {
          "t": "MTR 서버의 웹 지도 주소를 찾아보세요. 서버가 여러분의 컴퓨터에서 실행되는 경우 주소는 이미 목록에 있습니다. <code>http://localhost:8888</code>. 다른 사람의 서버에 대해 관리자에게 지도 주소를 요청하면 <code>http://address:port</code>와 같습니다."
        },
        {
          "t": "<b>Settings</b> 탭 → <b>MTR Servers</b> 블록을 열고 필드에 주소를 입력하고 <b>+</b>을 누르면 위의 드롭다운에서 서버를 선택하십시오.",
          "n": "로컬호스트:8888 주소는 항상 존재하며 제거할 수 없습니다. <b>−</b> 버튼은 선택된 주소를 목록에서 삭제합니다."
        },
        {
          "t": "몇 초 동안 기다립니다. 상태 라인이 <b>MTR online</b>, 역과 노선이 로드되면 앱이 자체적으로 데이터를 업데이트합니다.",
          "n": "대신 MTR와 연결이 없는 경우 가이드 참조"
        },
        {
          "t": "<b>역 일정이</b> 탭을 열고 역 이름을 입력하기 시작합니다. 제안 목록에서 필요한 것을 클릭하십시오."
        },
        {
          "t": "— 역 보드는 필드 아래에서 표시 됩니다. 다음 가이드에서 어떻게 읽어야 하는지 설명합니다."
        }
      ]
    },
    "board": {
      "title": "스테이션 게시판을 읽고",
      "lead": "보드는 하루 동안 역에 도착하는 모든 열차를 플랫폼에 따라 분류합니다.",
      "steps": [
        {
          "t": "검색 필드에서 역을 선택하세요. 그 옆에 있는 ☆는 즐겨찾기 목록에 추가됩니다."
        },
        {
          "t": "<b>row</b>는 플랫폼, <b>평선축</b>은 00:00에서 24:00까지의 시간입니다. <b>block</b>는 하나의 열차입니다. 노선 색상, 번호 및 도착 시간. “now” 마크는 현재 순간을 보여줍니다."
        },
        {
          "t": "블록 주위의 반지는 여행의 상태를 알려줍니다."
        },
        {
          "t": "도구 팁 (길, 시간, 이탈, 충돌) 을 보기 위해 블록을 누르십시오. 블록을 클릭하면 여행 카드, 노선 이름에 클릭하면 노선 카드를 열 수 있습니다."
        },
        {
          "t": "왼쪽 사이드바에는 플랫폼, 노선 및 기차 유형에 대한 필터가 있습니다. <b>+</b>/<b>−</b> 버튼 또는 <code>Ctrl</code>+ 마우스 바퀴를 보드 위에 확대합니다."
        },
        {
          "t": "“임박한 도착자” 블록은 가장 가까운 열차를 나열하고 스스로 새로워집니다. 검색 필드의 녹색 점은 실시간 자동 새로워지는 것을 의미합니다.",
          "n": "“+2” 시간 옆에 서버에 의해 보고된 실시간 지연이 있습니다. 열차가 일정에서 몇 분 늦게 도착하는지."
        }
      ]
    },
    "edit": {
      "title": "손으로 여행 을 옮기 (拖放)",
      "lead": "열차가 서로 방해를 받으면 여행을 끌고 즉시 결과를 볼 수 있습니다. 앱 내에서만 편집이 생깁니다. 게임은 변경되지 않습니다. 일정 공식 (’ 루트 및 노선 카드를 참조) 는 결과를 게임에 가져갈 수 있도록 도와줍니다.",
      "steps": [
        {
          "t": "좌측 마우스 버튼으로 열차 블록을 누르면 왼쪽 또는 오른쪽으로 끌고 이동합니다. 시간이 바뀌고 블록은 노란색으로 변하고 — 손으로 편집된 것을 의미합니다. 끌고 다니는 동안 몇 분 동안의 전환을 볼 수 있습니다."
        },
        {
          "t": "회전 경로가 당신을 위해 처리됩니다. 종착역에 도달하는 열차는 뒤로 — 이 1 “회전 연쇄” 입니다. 여행을 옮기는 때, 연결된 연쇄 전체가 그와 함께 이동합니다. 그렇지 않으면 시간표는 떨어져 나갑니다. 연쇄를 보기 위해 <code>Ctrl</code>+를 클릭합니다. <code>Esc</code>는 하이라이트를 클리어합니다."
        },
        {
          "t": "<code>Shift</code> + 드래그 셔프스 <b> 모든 </b> 노선 여행 한 번에 (반향 방향도)"
        },
        {
          "t": "<code>Alt</code>+를 끌어 올리고 내려올 때 열차가 다른 플랫폼으로 이동합니다."
        },
        {
          "t": "생각 변경? <code>Ctrl+Z</code> 취소, <code>Ctrl+Y</code> 재개. “리셋 수동 편집” 사이드바 버튼은 모든 전환을 제거, 그리고 “리셋 변경 이 라이트” 의 라이트 카드는 그 라이트만 클리어합니다."
        },
        {
          "t": "블록에 오른쪽 클릭하면 빠른 행동 메뉴가 열립니다. 충돌 제안을 받아서, 체인을 강조하고, 루트’ 의 편집을 재설정합니다.",
          "n": "기차 그래프에도 똑같은 일이 있습니다. 기차 노선을 끌고 가세요."
        }
      ]
    },
    "conflicts": {
      "title": "갈등: 그 갈등을 찾아서 해결하는 방법",
      "lead": "충돌은 같은 플랫폼에 있는 두 열차가 서로 너무 가까이 (또는 물리적으로 겹치는) 이다. 같은 노선의 회전 쌍은 셀 수 없다.",
      "steps": [
        {
          "t": "얼마나 엄격해야 하는지 설정: <b>갈등의 최소 간격</b> 슬라이더는 사이드바에 있습니다. 기본적으로 3분입니다. 크기가 클수록 더 많은 충돌이 발견됩니다."
        },
        {
          "t": "문제점을 찾아보세요. 게시판에는 블록을 둘러싼 빨간 반지가 있습니다. (새로운 인터페이스에는 오른쪽에서 — 충돌 목록이 있습니다. — 모든 문제를 해결하기 위한 버튼이 있습니다.)"
        },
        {
          "t": "충돌에 있는 블록을 오른쪽 클릭 → “충돌 발견 — 제안”: 앱은 여행을 얼마나 많은 분으로 옮길 수 있는지 알려줍니다. <b>을 누르십시오. </b>을 적용하십시오."
        },
        {
          "t": "많은 갈등? “문제 영역” 탭에서 <b>Fix를 누르면 </b>를 역 카드에서 이동합니다. — 앱은 후속 열차를 하나씩 이동합니다."
        },
        {
          "t": "보드에서 결과를 확인해 보세요. 마음에 들지 않네요. <code>Ctrl+Z</code>을 누르세요.",
          "n": "자동 시프트는 각 도로를 자체적으로 움직이고 회전 체인을 정렬하지 않으므로 그 후 반대 방향으로 확인합니다."
        }
      ]
    },
    "graph": {
      "title": "기차 그래프",
      "lead": "이 그래프는 열차가 두 개의 역 사이를 어떻게 이동하는지 보여 줍니다. 열차가 어느 곳에서 서로 잡을 수 있는지, 그리고 그 간격이 너무 길거나 불균형하다는 것을 알 수 있도록 도와줍니다.",
      "steps": [
        {
          "t": "<b>트레인 그래프</b> 탭을 열고, A 역과 B 역을 입력하고 (동쪽 방향으로, 반드시 이웃이 아닙니다) <b>Build graf</b>.⇄ 버튼은 A와 B를 교환합니다."
        },
        {
          "t": "읽기 방법: <b> 수직</b> — 역, <b> 수평</b> — 시간. 각 선은 한 번 여행이다. 선이 — 을수록 열차가 빠르다. 평면 조각은 역의 정류입니다."
        },
        {
          "t": "사이드바에서: <b> 역행 </b>, <b> 인접 경로 </b> (선택된 경로의 일부만을 운행), <b> 충돌 </b>, <b> 기차 유형 </b>, <b> 역 그래프 </b> 및 확대. 왼쪽 필터 하단의 버튼으로 개별 노선을 표시하거나 숨깁니다."
        },
        {
          "t": "빨간색 표시기는 충돌입니다. 두 가지 유형이 있습니다. “station” (하나의 플랫폼에서 두 개의 열차가 너무 가까이) 및 “overtake” ( 같은 방향의 열차의 라인들이 역 사이를 가로지르는) 문제와 제안을 얻기 위해 그것을 올려 놓습니다. <i> 역의 </i> 열차의 경로가 통과하는 것은 완전히 정상입니다."
        },
        {
          "t": "도로를 옮기기기 위해 라인을 끌 (<code>Shift</code> 및 <code>Ctrl</code> 규칙은 게시판과 동일하다). 라인에 클릭하면 도로를 열 수 있습니다. 얇은 커넥터들은 회전 방향을 보여줍니다. 한 여행이 끝나는 곳과 역행이 시작하는 곳."
        }
      ]
    },
    "route": {
      "title": "노선 및 노선 카드",
      "lead": "“루트” 탭은 서버의 모든 라인을 나열합니다. 거기서 카드를 열습니다.",
      "steps": [
        {
          "t": "<b>Routes</b> 탭을 열 수 있습니다. 목록은 이름에 의해 검색, 타입 및 소스 (실적 / 초안) 로 필터링 및 열 헤더를 클릭하여 정렬 할 수 있습니다. 오른쪽 열은 지연 통계입니다. 그들은 응용 프로그램이 시작되는 순간부터 축적됩니다."
        },
        {
          "t": "라인을 클릭하여 노선 카드를 열 수 있습니다: 정류 (⧉ 버튼이 좌표를 복사합니다), 기차는 다이어그램과 시간표로 구성됩니다."
        },
        {
          "t": "표를 읽는 방법: <b>column</b>는 한 여행, <b>row</b>는 역이다. 셀은 계획된 시간을 나타냅니다. 생중계 오차는 괄호로 나타납니다. <b>!</b>는 충돌입니다. 도표는 수동 편집을 의미합니다. 지연은 기차가 아직 도달하지 않은 역에서만 표시됩니다."
        },
        {
          "t": "헤더에 있는 버튼: ☆ (길과 그 역은 쌍으로 즐겨찾기로 이동한다), “역길”, “열차 그래프를 열”, “이 라운드를 기반으로 로프트를 작성”, “이 라운드의 편집을 다시 설정”."
        },
        {
          "t": "시간표를 게임으로 가져오려면 <b>표 공식</b> (⧉ 버튼) 을 복사하십시오. 형식은 <code>D+X*I</code>: <b>D</b>는 첫 출발 시간, <b>X</b>는 몇 번의 출발 시간, <b>I</b>는 간격입니다. 서버가 예상하는 것처럼 시간은 항상 UTC입니다.",
          "n": "손으로 이동한 여행은 자신의 시간으로 분리된 선으로 나열된다."
        }
      ]
    },
    "drafts": {
      "title": "초안 경로: 아이디어를 만들어내기 전에 테스트",
      "lead": "드래프트 라이트는 앱 내에서만 존재합니다. 그것은 게시판, 그래프 및 충돌 검색에 참여합니다. 따라서 새로운 라인이 네트워크에 어떤 영향을 미칠지 미리 알 수 있습니다.",
      "steps": [
        {
          "t": "<b>+ 새 드래프트 로트</b>을 누르면 ( 버튼은 여러 탭에 있습니다)."
        },
        {
          "t": "이름, 번호, 색상, 타입을 작성하세요."
        },
        {
          "t": "<b>Stops</b> 블록에서 스테이션 이름을 입력하여 목록에서 선택하십시오. 정류 순서를 추가하십시오. 주거 및 발 시간 자동으로 제안되며 편집 할 수 있습니다."
        },
        {
          "t": "첫 번째 역에서 출발 시간을 설정하십시오. 또한 <b>interval</b> (<code>HH:MM:SS</code>, 예를 들어 <code>02:00:00</code>) 를 입력하면 그 단계에서 하루 종일 여행이 생성됩니다."
        },
        {
          "t": "<b>Save</b>을 누르면 “draft” 로 표시된 목록에서 노선이 표시됩니다. 단일 여행은 노선 카드에 추가되거나 제거될 수 있습니다."
        },
        {
          "t": "단축: 실제 노선에서’ s 카드를 누르 “이 노선에 기초한 도표를 만들”  — 모든 정류와 발 시간들은 복사되어, 당신은 단지 그들을 조정합니다.",
          "n": "드래프트 라이트는 게임에 들어가지 않습니다. 라인을 진짜로 만들려면 카드에서 스케줄 공식을 사용하세요."
        }
      ]
    },
    "problems": {
      "title": "문제 영역: 전체 네트워크의 요약",
      "lead": "이 탭은 주의가 필요한 것을 수집합니다. 충돌이 있는 역과 지연되는 노선.",
      "steps": [
        {
          "t": "<b>문제 영역</b> 탭을 열고 위쪽의 스위치는 전체 네트워크 또는 즐겨찾기에만 요약을 제한합니다."
        },
        {
          "t": "부문: <b>역별 충돌</b>, <b>경로 충돌</b>, <b> — 이제 늦었어 — </b> 그리고 <b>가장 큰 평균 지연</b>. 경로와 그 역은 하나의 카드로 표시됩니다."
        },
        {
          "t": "역에 클릭하면 보드, 노선에 클릭하면 카드가 열립니다. 역 카드는 <b>Fix을 클릭하면 </b> 버튼을 옮깁니다."
        },
        {
          "t": "작업 중에 데이터가 축적됩니다. 앱은 배경 스테이션을 분석하므로 개시 후 몇 분 후에 요약이 더 완전합니다. 새로운 인터페이스의 “Rescan” 버튼은 다시 분석을 시작합니다."
        }
      ]
    },
    "favorites": {
      "title": "가장 좋아하는 것: 빠른 접근",
      "lead": "종종 필요한 역과 노선은 한 번의 클릭으로 고정되어 열 수 있습니다.",
      "steps": [
        {
          "t": "<b>역 및 노선</b> 목록에서 이름 왼쪽의 ☆를 누르세요. <b>즐겨찾기</b>가 위로 이동합니다."
        },
        {
          "t": "사이드 메뉴에 즐겨찾기가 표시됩니다. ×를 눌러 항목을 제거합니다."
        },
        {
          "t": "경로는 <b>pair</b>로 반향 방향으로 추가됩니다. 하나를 제거하면 둘 다 제거됩니다."
        },
        {
          "t": "즐겨찾기는 서버에 속한다. 서버를 전환한 후에 그 역만 표시된다.",
          "n": "알림 및 문제 영역은 선호하는 것에만 제한될 수 있습니다."
        }
      ]
    },
    "notifications": {
      "title": "분쟁 및 지연에 대한 통지",
      "lead": "이 앱은 다른 창에서 바쁜 동안 경고할 수 있습니다.",
      "steps": [
        {
          "t": "<b> 설정</b> → <b> 통지</b> 블록을 열십시오."
        },
        {
          "t": "필요한 것: 새로운 플랫폼 충돌 및 새로운 지연에 대한 알림"
        },
        {
          "t": "소음 “Favorites only” 를 켜지 않도록 하고, 알림들 사이의 휴식을 설정해야 합니다.",
          "n": "시스템에서 알림을 차단하는 경우 블록 아래 — 시스템 설정에서 알림을 허용하는 지표가 표시됩니다."
        }
      ]
    },
    "boards": {
      "title": "편집자: 인쇄 가능한 역 시간표",
      "lead": "“편집자” 탭 → “시간표” 은 정류장에서 매달리는 것과 같은 인쇄 가능한 일정을 위한 캔버스입니다. 일정은 버튼으로 삽입되며 나머지는 스스로 정리합니다.",
      "steps": [
        {
          "t": "<b>Editor</b>을 열고 <b>Timetable</b> 모드를 선택하세요."
        },
        {
          "t": "역을 선택하고 <b>역 시간표 삽입</b>을 누르세요. 노선 하나의 출발 시간표가 필요하면 방향을 선택하고 첫 역의 출발 시간을 삽입하세요."
        },
        {
          "t": "테이블 조율: <b>Columns</b> ( 도착, 출발, 라인, 노선 색상, 목적지, 플랫폼) → “Columns”; <b>Filters</b>; 섹션의 숫자; 글꼴 크기; 시간 간 간격; 화면 언어."
        },
        {
          "t": "<b>Insert</b> 버튼으로 장식을 추가하십시오: 텍스트, 사각형, 원, 삼각형, 라인, 이미지, 스테이션 스케임. 모든 객체를 끌고, 각 손잡이 (<code>Shift</code> — 45° 단계) 로 회전하고, “Object” 패널에서 변경할 수 있습니다: 색상, 배열, 계층, 그룹 (<code>Ctrl+G</code>), 복사 (<code>Ctrl+D</code>), 라인 스타일, 불투명성."
        },
        {
          "t": "텍스트: 검색 가능한 목록에서 글꼴을 선택하십시오 (★ 좋아하는 것); “PC 글꼴” 버튼은 시스템에 설치된 글꼴을 추가합니다."
        },
        {
          "t": "테이블 셀은 손으로 편집 할 수 있습니다 — 편집은 유지되고 테이블 재구성에서 살아남습니다. “Fit sheet to table” 버튼은 페이지 크기에 적합합니다."
        },
        {
          "t": "완료되면: <b>Export PNG</b> (1×, 2× 또는 4×), 클립보드에 복사하고, 미리 설정으로 저장하거나 <b>share 코드</b> — 텍스트를 만들 수 있습니다.",
          "n": "<code>Ctrl</code> + 바퀴 또는 +/− 버튼으로 캔버스를 확대하여 <code>Ctrl+Z</code> / <code>Ctrl+Y</code>로 취소하고 재개합니다."
        }
      ]
    },
    "scheme": {
      "title": "네트워크 지도: 라인 다이어그램을 그리",
      "lead": "지도 편집기는 서버 데이터에서 지하철이나 트램 라인의 깔끔한 라인 다이어그램을 만들고, 손으로 닦아 공유할 수 있습니다.",
      "steps": [
        {
          "t": "사이드 메뉴에서 <b>노선도</b>를 여세요. 목록 옆의 ＋로 각각 설정이 다른 노선도를 추가할 수 있습니다."
        },
        {
          "t": "<b>Route type</b>을 누르면 어떤 것을 그리는지 표시하고 <b>Build을 누르면 MTR</b>에서 — 역과 라인은 실제 좌표로 표시됩니다."
        },
        {
          "t": "지도가 이미 존재한다면, 재건 전에 앱은 추가, 제거 또는 이름이 변경되는 것을 보여줍니다."
        },
        {
          "t": "왼쪽의 도구 (버튼이 열키를 표시한다) 를 사용하여 결과를 닦으십시오: <code>V</code> 선택, <code>L</code> 라인, <code>S</code> 역, <code>T</code> 전송, <code>R</code>/<code>O</code>/<code>D</code> 모양, <code>A</code> 텍스트, <code>I</code> 아이콘."
        },
        {
          "t": "역을 선택하고 오른쪽 패널의 ↑ 및 ↓로 각 방향의 노선 순서를 바꾸세요. 종점의 노선 번호는 끌어서 이동할 수 있습니다. 범례를 클릭하면 행과 색상을 편집할 수 있습니다."
        },
        {
          "t": "<b> 라이브 데이터</b>를 켜고, 충돌이 있는 역에 붉은 반지를 보며, 지도에 있는 늦은 선에 파동하는 것을 볼 수 있습니다."
        },
        {
          "t": "공유: <b>공유</b> 버튼을 통해 하나의 <b>HTML 파일</b> (누구든지 접속을 할 수 있습니다) 또는 지도를 열 수 있습니다 <b>브라우저에서</b> 그곳은 스스로를 신선하게 만듭니다. <b>수출 PNG/SVG</b> 그림과 <b>시간표</b> 지도를 인쇄할 수 있는 스케줄에 넣습니다.",
          "n": "듀오는 <code>Ctrl+Z</code>, 또한 MTR에서 전체⤢ 빌드.⤢ 버튼은 지도와 화면을 맞춘다."
        }
      ]
    },
    "settings": {
      "title": "설정: 언어, 시간, 외모, 업데이트",
      "lead": "설정을 자동으로 저장하고 다시 시작하면 살아남습니다.",
      "steps": [
        {
          "t": "<b>Language</b>: “Auto” 는 시스템 언어를 따르고 RU, EN, DE, FR, PL, PT 및 CS가 사용 가능합니다. <b> 시간 구역</b>: 모든 시간은 동시에 재 계산되며 서버 자체는 UTC로 저장합니다."
        },
        {
          "t": "<b>MTR Servers</b>는 주소의 목록입니다. 서버를 전환하여 데이터를 다시 로드합니다."
        },
        {
          "t": "<b> 라이트 마크 </b>: 각 타입 (열차, 트램, 버스...) 에 대해 배지 모양을 선택하고 그 안에 있는 것을 선택합니다."
        },
        {
          "t": "<b>사이드 메뉴</b>에서 역 시간표, 열차 운행 그래프, 편집기, 설정을 열 수 있습니다. 상단 버튼으로 메뉴를 접습니다."
        },
        {
          "t": "<b> 업데이트</b>: 앱 자체는 새로운 버전을 확인합니다. “Beta 버전을 수신합니다” 이전에는 새로운 것을 제공하지만 오류가 발생할 수 있습니다. “업데이트를 확인합니다” 버튼은 수동으로 확인합니다."
        },
        {
          "t": "<b>Diagnostics</b> → — Bug-report file — 는 버전, 서버 상태 및 최근 오류가 있는 텍스트 파일을 저장합니다. 비밀번호나 개인 데이터가 없습니다."
        }
      ]
    },
    "trouble": {
      "title": "만약 뭔가 잘못되면",
      "lead": "일반적인 상황과 그에 대해 어떻게 해야 하는지",
      "steps": [
        {
          "t": "<b> “MTR”.</b> 서버가 실행되고 있는지 확인하고, 설정에서 올바른 주소가 선택되고, 서버에서 웹 지도가 활성화되어 있습니다 (지도가 해당 주소에서 브라우저에서 열어야 합니다). 앱은 그 동안 마지막 저장된 데이터를 계속 보여줍니다."
        },
        {
          "t": "<b> 스테이션 목록은 빈 상태입니다. </b> 시작 후 몇 초 동안 기다립니다. 또는 서버 스위치를 — 데이터가 여전히 로드됩니다."
        },
        {
          "t": "<b> 시간표는 틀렸습니다. </b> 설정에서 시간 구역을 확인하세요: 시스템 구역은 기본적으로 사용됩니다. 그래프는 지역 중일부터 중일까지 실행됩니다."
        },
        {
          "t": "<b> 지연은 보이지 않습니다. </b> 그들은 실시간 데이터와 함께 제공됩니다. 서버가 오랫동안 응답하지 않으면 응용 프로그램은 오래된 스냅샷을 표시하고’ live’ انحراف을 숨깁니다."
        },
        {
          "t": "<b> 편집이 사라졌습니다. </b> 편집 및 좋아하는 것은 서버마다 저장됩니다. 당신이 만든 서버와 동일한 서버를 선택하는지 확인하십시오."
        },
        {
          "t": "<b> 도움 이 되지 않았습니다. </b> “Bug- report file” (Settings → Diagnostics) 를 저장하고 “Support” 버튼을 통해 보내십시오."
        }
      ]
    },
    "keys": {
      "title": "속임수표: 마우스 및 핫키",
      "lead": "보드와 그래프에서 가장 유용한 조합",
      "steps": [
        {
          "t": "다음을 명심하세요:",
          "n": "에디터는 자신의 키를 가지고 있습니다: <code>Ctrl+G</code> 그룹, <code>Ctrl+D</code> 복제, <code>Del</code> 삭제; 네트워크 지도에서 도구 문자는 <code>V L S T R O D A I</code>."
        }
      ]
    }
  },
  "fig": {
    "MTR Servers": "MTR 서버",
    "MTR online": "온라인 MTR",
    "Settings: server list": "설정: 서버 목록",
    "+ New draft route": "+ 새로운 노선",
    "Station search with suggestions": "제안으로 역 검색",
    "now": "이제",
    "conflict": "갈등",
    "late": "늦은 시간",
    "early": "일찍",
    "platform moved": "이동하는 플랫폼",
    "edited by hand": "손으로 편집",
    "Board of station Alpha": "알파 역 보드",
    "Red ring": "붉은 반지",
    "conflict: too close to another train": "충돌: 다른 열차에 너무 가까이",
    "Amber": "앰버",
    "the train is late": "열차가 늦었어",
    "Mint": "나뭇가지",
    "arrives ahead of schedule": "일정에 앞서 도착합니다.",
    "Blue": "파란색",
    "platform changed by hand": "수동으로 변경된 플랫폼",
    "Yellow dashes": "노란색 띠",
    "you moved the time": "시간을 옮겼어",
    "What the rings mean": "반지가 무슨 뜻인지",
    "min": "분",
    "↳ the reverse-direction trip (turnaround chain) moves along": "↳ 역향 여행 (회복 체인) 이 따라 이동합니다",
    "all trips": "모든 여행",
    "platform": "플랫폼",
    "undo": "해제",
    "Ctrl+click": "Ctrl+click",
    "chain": "연쇄",
    "Dragging a train block": "열차 블록을 끌고",
    "Conflict found — suggestion:": "갈등은 발견 — 제안:",
    "Shift L3 by 4 min": "시차 L3 4분",
    "Apply": "적용",
    "Highlight turnaround chain": "하이라이트 회전 체인",
    "↩ Reset route edits": "↩ 라이트 편집을 재설정",
    "Open route card": "오픈 라이트 카드",
    "Context menu of a block": "블록의 컨텍스트 메뉴",
    "Min. interval for a conflict": "갈등의 최소 간격",
    "3 min": "3분",
    "Platforms": "플랫폼",
    "Routes": "경로",
    "Sidebar filters": "사이드바 필터",
    "Overtake: L3 catches up with R1": "과잉 복용: L3는 R1를 따라잡는다",
    "Tip: move R1 3 min earlier": "팁: R1를 3분 전에 옮기세요",
    "Train graph Alpha — Delta": "기차 그래프 알파 — 델타",
    "Reverse": "반전",
    "Graph": "그래프",
    "Draft from this": "이 문서의 초안",
    "Reset edits": "리셋 편집",
    "“!” conflict · dashes — manual edit · (+2) — live delay, min": "— ! — 갈등 · —  —  —  —  —  —  —  —  —  —  —  —  —  —  —  —  —  —  —  —  —  —  —  —  —  —  —  —  —  —  —  —  —  —  —  —  —  —  —  —  —  —  —  —  —  —  —  —  —  —  —  —  —  —  —  —  —  —  —  —  —  —  —  —  —  —  —  —  —  —  —  —  —  —  —  —  —  —  —  —  —  —  —  —  —  —  —  —  —  —  —  —  —  —  —  —",
    "Route card": "노선 카드",
    "Name": "이름",
    "Number": "번호",
    "Color": "색상",
    "Type": "유형",
    "Departure": "출발",
    "Interval": "간격",
    "Stops": "멈춰",
    "Add a station…": "역을 추가해...",
    "Save": "저장",
    "Cancel": "취소",
    "Draft route form": "노선 표본",
    "Whole network": "전체 네트워크",
    "Favorites": "가장 좋아하는 것",
    "Conflicts by station": "역별 갈등",
    "Delayed now": "이제 늦었어",
    "Largest average delay": "가장 큰 평균 지연",
    "Fix by shifting": "이동으로 수정",
    "The “Problem areas” tab": "“문제 영역” 탭",
    "Quick-access bar: click to open, × to remove": "빠른 액세스 바: 열기 위해 클릭, × 제거하기 위해 클릭",
    "Notifications": "통지",
    "New platform conflicts": "새로운 플랫폼 충돌",
    "New delays": "새로운 지연",
    "Delay threshold": "지연률",
    "Favorites only": "즐겨찾기만",
    "Notification settings": "통지 설정",
    "Insert · Object · Text": "삽입 · 객체 · 텍스트",
    "Departures": "출발",
    "Insert station schedule": "역 일정을 삽입",
    "Editor: printable station timetable": "편집자: 프린터 스테이션 시간표",
    "Build from MTR": "MTR에서 제작",
    "Export PNG": "PNG를 수출",
    "Share": "공유",
    "Properties": "재산",
    "Network map (made-up)": "네트워크 지도 (조립)",
    "Share the map": "지도 공유",
    "HTML file": "HTML 파일",
    "One file: opens anywhere, even offline.": "한 파일: 오프라인에서도 어디서든 열 수 있습니다.",
    "Save HTML file": "HTML 파일을 저장",
    "In a browser": "브라우저에서",
    "While the app runs, the tab refreshes itself.": "앱이 실행되는 동안, 탭은 스스로 업데이트됩니다.",
    "Open in browser": "브라우저에서 열기",
    "The Share dialog": "공유 대화서",
    "Route markers": "경로 표시기",
    "Shape and content are set separately for each route type": "형태와 내용은 각 노선 유형에 대해 별도로 설정됩니다.",
    "Route marker shapes": "경로 표시자 모양",
    "Language": "언어",
    "Time zone": "시간 구역",
    "Interface": "인터페이스",
    "☐ new look": "☐ 새로운 모습",
    "Updates": "업데이트",
    "☐ beta builds": "☐ 베타 빌드",
    "Diagnostics": "진단",
    "bug-report file": "버그 보고 파일",
    "The Settings tab": "설정 탭",
    "zoom the board and graph": "게시판과 그래프를 확대",
    "shift all trips of a route": "노선의 모든 이동을 변경",
    "other platform": "다른 플랫폼",
    "highlight turnaround chain": "하이라이트 회전 체인",
    "clear highlight / selection": "명확한 하이라이트 / 선택",
    "undo / redo": "취소 / 재개",
    "en": "에",
    "Hotkeys": "하트키"
  }
});

window.Guide.addLang("ja", {
  "ui": {
    "hint": "初心者向けのステップ・バイ・ステップガイド:主題を選択し,開き,順序に従ってください.すべての画像は捏造されたデータを使用します.",
    "search": "ガイドを探して...",
    "none": "何も見つかりませんでした 別の言葉を使ってみてください",
    "steps": "ステップ",
    "min": "年間",
    "level": [
      "初心者",
      "中間",
      "高級"
    ],
    "tip": "提示",
    "warn": "重要なこと",
    "startHere": "ここから始め",
    "order": "提案順:「速スタート」→「ボードを読む」→「移動旅行」→「紛争」. 余りは必要に応じて."
  },
  "g": {
    "magic": {
      "title": "MAGIC MTR: 地図、到着情報、アカウント連携",
      "lead": "Minecraft サーバーに MAGIC MTR が導入されていれば、地理地図、拡張到着案内、車両基地や列車のデータを表示できます。",
      "steps": [
        {
          "t": "MTR サーバーを選択し、<b>設定 → MAGIC MTR</b>でダッシュボードのアドレスを確認します。既定では同じホストのポート <code>8088</code> を使用します。別のアドレスを使う場合は管理者に確認してください。"
        },
        {
          "t": "<b>地理地図</b>を開きます。別タブが必要な場合は「ブラウザーで開く」を選びます。通常の到着案内の下に<b>今後24時間</b>が表示されます。サーバーがデータを提供している場合、路線カードには車両基地や列車の情報も表示されます。"
        },
        {
          "t": "公開データはログインせずに閲覧できます。連携するには、同じサーバーでゲーム内コマンド <code>/magic auth</code> を実行し、<b>設定 → MAGIC MTR</b>で6桁のコードを入力します。ここで地図の編集権限の確認や連携解除ができます。"
        }
      ]
    },
    "start": {
      "title": "スピードスタート:最初のスケジュールを接続して開く",
      "lead": "Minecraft Transit Railway モードとウェブマップが有効になっているMinecraftサーバーが必要です.このアプリはゲームで何も変更しません.",
      "steps": [
        {
          "t": "MTRサーバーのウェブマップアドレスを見つけます.サーバーが自分のコンピュータで実行されている場合,アドレスはすでにリストに含まれています: <code>http://localhost:8888</code>サーバの管理者に地図アドレスを求めます <code>http://address:port</code>."
        },
        {
          "t": "<b>Settings</b> タブ → <b>MTR Servers</b> ブロックを開いて,フィールドにアドレス入力して,<b>+</b> を押して,上のドロップダウンでサーバーを選択します.",
          "n": "ローカルホスト:8888アドレスは常に存在し,削除できません.<b>−</b> ボタンは選択されたアドレスをリストから削除します."
        },
        {
          "t": "ステータスラインで <b>MTR online</b>が表示される時,駅とルートがロードされます. その後,アプリはデータを自力で更新します.",
          "n": "MTR への接続がないと書いてある場合は,ガイドを参照してください"
        },
        {
          "t": "<b>駅スケジュール</b>タブを開いて,駅名を入力し,提案リストで必要なものをクリックします."
        },
        {
          "t": "完成 —  ステーションボードはフィールドの下に表示されます.それを読み取る方法は次のガイドに記載されています."
        }
      ]
    },
    "board": {
      "title": "ステーションボードを読んでいる",
      "lead": "板には,一日中駅に到着する列車がすべて表示され,プラットフォームによって分類されています.",
      "steps": [
        {
          "t": "検索フィールドで駅を選択します. その隣の ☆ は,それをお気に入りに追加します."
        },
        {
          "t": "A <b>列</b> プラットフォームであり, <b>横軸</b> 日中の時間 00:00 から 24:00 (あなたの時間帯) <b>ブロック</b> 列車は1列車である:ルート色,番号,到着時間.「now」マークは現在の瞬間を示します."
        },
        {
          "t": "ブロックの周りのリングは 旅の状況を教えてくれます"
        },
        {
          "t": "ツール提示 (ルート,時間,偏差,衝突) を表示するにはブロックを横切って移動してください.ブロックをクリックすると旅行カードが開きます.ルート名をクリックするとルートカードが開きます."
        },
        {
          "t": "左サイドバーには,プラットフォーム,ルート,列車の種類に関するフィルターがあります. <b>+</b>/<b>−</b> ボタンまたは <code>Ctrl</code> フィルターをリセットすると すべてが戻ります"
        },
        {
          "t": "「即日到着」ブロックは,最も近い列車をリストし,自体をリフレッシュします.検索フィールドの緑の点は,ライブ自動リフレッシュがオンであることを意味します.",
          "n": "「+2」時間付近には,サーバーが報告したライブ遅延です."
        }
      ]
    },
    "edit": {
      "title": "手動で移動する (ドラッグ&ドロップ)",
      "lead": "列車が互いの道を』ぐるぐるに引っ張って結果を見ることができます. 編集はアプリ内でのみ生じます. ゲームは変更されません.スケジュール公式 (路線とルートカードを参照) は結果をゲームに持ち込むのに役立ちます.",
      "steps": [
        {
          "t": "左のマウスのボタンを押して左または右に引っ張ります.時間変化し,ブロックが黄色になり,手動で編集されたという意味です.引っ張っている間に数分でシフトが表示されます."
        },
        {
          "t": "ターンオーバーは,あなたのために処理されます.ターンオーバーは,ターミナスを到達する列車が戻ります. ターンオーバーチェーンが1つです. 旅行を移動すると,連結されたチェーン全体がそれとともに移動します. そうでなければスケジュールが離れているでしょう. チェーンを見るために <code>Ctrl</code>+をクリックしてください. <code>Esc</code>はハイライトをクリアします."
        },
        {
          "t": "<code>Shift</code> +ドラッグシフト <b> すべての</b>回路を同時に移動する (逆方向も)."
        },
        {
          "t": "<code>Alt</code> + 上下に引くと列車は別のプラットフォームに移動します."
        },
        {
          "t": "変更しましたか? <code>Ctrl+Z</code> はキャンセル, <code>Ctrl+Y</code> は再起動します. —  リセット 手動編集 —  サイドバー ボタンはすべてのシフトを削除し,路線カードのこの路線のリセット編集は,その路線のみをクリアします."
        },
        {
          "t": "ブロックを右クリックすると,迅速なアクションメニューが開きます. 紛争提案を受け入れ,チェーンを強調し,ルート』の編集をリセットします.",
          "n": "列車線を引っ張って行け"
        }
      ]
    },
    "conflicts": {
      "title": "紛争: 解決方法",
      "lead": "衝突とは,同じコースの2列列車が互いにあまりにも近く (または物理的に重なり合っている) である.同じコースのターンオーバーペアは数えられない.",
      "steps": [
        {
          "t": "厳格さを設定する: <b>紛争の最小期間</b> スライダーがサイドバー (3分デフォルトで) で表示されます. 大きければ大きいほど,多くの衝突が表示されます."
        },
        {
          "t": "ブロックの周りに赤いリングが表示される (新しいインターフェースには右側には —  紛争 —  リストがあり, —  解決すべての —  ボタンが表示されます)."
        },
        {
          "t": "衝突中のブロックを右クリック →「衝突が見つかりました —  提案」:アプリは移動を何分間で変更するか教えてくれます. <b> 押してください </b> 適用してください."
        },
        {
          "t": "「問題領域」タブを押す <b>変更によって修正</b> ステーションカードの上で —  アプリは後列車を1つずつ (最大20分ずつ) 移動します"
        },
        {
          "t": "ボードで結果を確認してください 気に入らないので <code>Ctrl+Z</code>を押してください",
          "n": "自動シフトは各回を単独で移動し ターンアワーチェーンを並べないので 後で逆方向をチェックします"
        }
      ]
    },
    "graph": {
      "title": "列車グラフ",
      "lead": "このグラフは,列車が2つの駅間の移動を図示し,列車が互いに追いつく場所や,間隔が長すぎたり,不均等になる場所を見出すのに役立ちます.",
      "steps": [
        {
          "t": "<b>Train graph</b>タブを開いて,駅 Aと駅 B (同じ方向で,必ずしも隣人ではない) を入力し,<b>Build graph</b>.⇄ ボタンはAとBを交換します."
        },
        {
          "t": "読み方: <b>垂直</b> —  駅, <b>水平</b> —  時間.各行は1回.線が急ぐほど,列車は速くなる.平面の部分は駅の停止です."
        },
        {
          "t": "サイドバーでは: <b>逆行</b>, <b>近隣路線</b> (選択された線路の一部しか走っていない), <b>衝突</b>, <b>列車タイプ</b>, <b>駅のグラフ</b>と拡大.伝説のルートにクリックするとそれを隠します. 左側のフィルター下部のボタンで路線ごとの表示を切り替えます。"
        },
        {
          "t": "赤いマーカーとは衝突である. 2種類のものがあります.「駅」(1つのプラットフォームで2つの列車があまりにも近くにある) と「オーバーテイク」(同じ方向の列車の線が駅の間を交差する). 問題と提案を得るためにそれを横切る. <i>対</i>列車の線が交差するのは完全に正常です."
        },
        {
          "t": "<code>Shift</code> と <code>Ctrl</code> の 規則 は 掲示板 の よう に 同じ です. 線 に クリック する と 旅 を 開く. 薄い 接続 は ターン アウト を 示す: 旅 の 一つ の 終わり と 逆 の 始まり が ある."
        }
      ]
    },
    "route": {
      "title": "経路と経路カード",
      "lead": "「路線」タブはサーバーの各行列をリストする.そこからカードを開きます.",
      "steps": [
        {
          "t": "<b>Routes</b>タブを開く.リストは名前によって検索し,タイプとソース (リアル/ドラフト) によってフィルタリングし,列ヘッダーをクリックしてソートすることができます.右側の列は遅延統計であり,アプリが起動する瞬間から蓄積されます."
        },
        {
          "t": "列をクリックしてルートカードを開きます:ストップ (⧉ ボタンがコピーをコピーする) 列表とスケジュール."
        },
        {
          "t": "表を読む方法: <b>コラム</b>は1回行い, <b>row</b>は駅です. セルは予定された時間を表示します. ライブ偏差は括弧であります. <b>!</b>は衝突です. ストライプは手動編集を意味します. 遅延は列車がまだ到達していない駅のみに表示されます."
        },
        {
          "t": "ヘッダのボタンは: ☆ (ルートと逆はペアとしてお気に入りに行きます),「逆路」,「電車のグラフを開く」,「この路線に基づいてルート草案を作成」,「この路線の編集を再設定」."
        },
        {
          "t": "タイムスケジュールをゲームに持ち込むために, <b>スケジュール公式</b> (⧉ ボタンをコピーする) をコピーする.フォーマットは<code>D+X*I</code>: <b>D</b> は最初の出発時間, <b>X</b> は何度出発するかを, <b>I</b> は間隔です.サーバーが予想するように時間は常に UTCです.",
          "n": "手動で移動した旅行は,独自の時間を持つ別列列として記載されています."
        }
      ]
    },
    "drafts": {
      "title": "計画路線:アイデアを構築する前に試す",
      "lead": "図面と衝突検索は,アプリ内でのみ存在します.新しい線がネットワークにどのように影響を与えるかを事前に見ることができます.",
      "steps": [
        {
          "t": "<b>+ ニュードラフトルート</b>を押す (ボタンは複数のタブであります). フォームが開きます."
        },
        {
          "t": "名前,番号,色,タイプを記入します 倉庫はオプションです"
        },
        {
          "t": "<b>Stops</b>ブロックでは,駅名を入力し,リストから選択します. 停止順に追加します. 滞在時間と脚時間は自動的に提案され,編集できます."
        },
        {
          "t": "最初の駅からの出発時間を設定します.また<b>インターバル</b> (<code>HH:MM:SS</code>,例えば<code>02:00:00</code>) を入力すると,そのステップで全日間の旅行が生成されます."
        },
        {
          "t": "<b>Save</b>を押してください. 経路は\"draft —  \"と記されているリストに表示されます. 単行旅行は経路カードに追加または削除できます."
        },
        {
          "t": "ショートカット:実際のルート』のカードを押して「このルートに基づいて草案を作成します」 —  すべてのストップと足の時間はコピーされます.",
          "n": "ドラフトルートがゲームに入らない. ラインをリアルに構築するには,カードからスケジュール式を使用します."
        }
      ]
    },
    "problems": {
      "title": "課題領域:ネットワーク全体の概要",
      "lead": "このタブでは注意が必要とするものを収集します 紛争のある駅や遅い路線です",
      "steps": [
        {
          "t": "開け <b>問題分野</b> 上のスイッチは,全体のネットワークまたはお気に入りのみに概要を制限します"
        },
        {
          "t": "セクション: <b>駅による衝突</b>, <b>経路による紛争</b>, <b>遅れてる</b> そして <b>最大の平均遅延</b>経路とその逆は1枚のカードとして表示される —  ターンバウンドで同じ列車である."
        },
        {
          "t": "ステーションのカードは<b>Fixで</b>ボタンを移動します (「衝突」参照)."
        },
        {
          "t": "作業中にデータが蓄積されます.アプリは背景のステーションを分析します. スタート後数分後に概要がより完全になります. 新しいインターフェースの「Rescan」ボタンは再起動します."
        }
      ]
    },
    "favorites": {
      "title": "気に入った: 迅速なアクセス",
      "lead": "通常必要な駅や路線は 一点クリックで 固定して開きます",
      "steps": [
        {
          "t": "<b>駅と路線</b>の一覧で名前の左の ☆ を押すと、<b>お気に入り</b>が上に移動します。"
        },
        {
          "t": "お気に入りはサイドメニューに表示されます。× で項目を削除できます。"
        },
        {
          "t": "経路は逆方向で<b>pair</b>として追加される. 1 つを取り除くと両方を取り除く."
        },
        {
          "t": "好きなものはサーバーに属します:サーバーを切り替えた後,そのステーションのみ表示されます.",
          "n": "通知と問題領域は,お気に入りのみに限定できます."
        }
      ]
    },
    "notifications": {
      "title": "紛争と遅延に関する通知",
      "lead": "アプリは別の窓で忙しくて警告することができます.",
      "steps": [
        {
          "t": "<b> 設定</b> → <b> 通知</b> ブロックを開く."
        },
        {
          "t": "新しいプラットフォームの衝突や延期に関する通知. 延期については数分で制限を選択してください."
        },
        {
          "t": "騒音の開關を避けるために「好きなだけ」通知の間間の休憩を設定する.",
          "n": "システムが通知をブロックする場合は,ブロックの下には システム設定で通知を許可するというヒントが表示されます."
        }
      ]
    },
    "boards": {
      "title": "編集者: 印刷可能な駅の時間表",
      "lead": "「編集者」タブ →「タイムテーブル」は,ストップに掛けるような印刷可能なスケジュールのためのキャンバスです:スケジュールがボタンを押して挿入され,残りは自分で整理します.",
      "steps": [
        {
          "t": "<b>Editor</b> を開き,<b>Timetable</b> モードを選択します.シートのサイズ (A4肖像画,A4風景またはカスタム) と背景色を選択します."
        },
        {
          "t": "駅を選んで<b>駅の時刻表を挿入</b>を押します。路線別に作るには方向を選び、始発駅の出発時刻を挿入します。"
        },
        {
          "t": "テーブルを調節する: <b> コラム</b> (到着,出発,ライン,経路色,目的地,プラットフォーム) →「コラム」を挿入する; <b> フィルター</b>; セクションの数; フォントサイズ; 時間間のギャップ; キャンバス言語."
        },
        {
          "t": "<b>Insert</b> ボタンを使って装飾を加える.テキスト,正方形,円,三角形,線,画像,駅スケッチ.すべてのオブジェクトを引っ張って,角柄 (<code>Shift</code> —  45°ステップ) によって回転し,「Object」パネルで変更できます:色,配列,層,グループ (<code>Ctrl+G</code>),コピー (<code>Ctrl+D</code>),ラインスタイル,不透明性."
        },
        {
          "t": "テキスト:検索可能リストからフォントを選択 (★ 好きなもの);「PCフォント」ボタンはシステムにインストールされたフォントを追加します."
        },
        {
          "t": "テーブルセルを手動で編集できます 編集は保存され,テーブル再構築に生き残ります. ページにページを合わせるボタンは,ページサイズに合致します."
        },
        {
          "t": "完成後: <b>Export PNG</b> (1×, 2×または 4×), クリップボードにコピーして,プリセットとして保存するか, <b>share code</b> —  のテキストを作成して 輸入コード —  を介してペーストする友人に送信できます.",
          "n": "<code>Ctrl</code>+ホイールまたは +/−ボタンを使ってキャンバスを拡大します. <code>Ctrl+Z</code> / <code>Ctrl+Y</code>で削除して再現します."
        }
      ]
    },
    "scheme": {
      "title": "ネットワークマップ:線図を描く",
      "lead": "マップエディタはサーバーデータから 地下鉄線や電車線のきれいな線図を作成し, 手作業でポリスして共有することができます.",
      "steps": [
        {
          "t": "サイドメニューから<b>ネットワーク図</b>を開きます。リスト横の ＋ で個別の設定を持つ図を追加できます。"
        },
        {
          "t": "<b>路線タイプ</b>を押して,何を描くかをマークします.その後<b>を押してMTR</b>からビルド —  駅と線は実際の座標で設定されます."
        },
        {
          "t": "マップが既に存在している場合,再構築前にアプリは追加,削除,または改名されるものを表示します. 手動編集は保存されます."
        },
        {
          "t": "左側のツール (ボタンでホットキーが表示される) で結果をポリッシュします. <code>V</code> 選択, <code>L</code> ライン, <code>S</code> 駅, <code>T</code> 転送, <code>R</code>/<code>O</code>/<code>D</code> 形, <code>A</code> テキスト, <code>I</code> アイコン.ドラッグ 駅とノード; ラインにダブルクリックするとポイントが追加されます. フレームで空間の選択をドラッグします."
        },
        {
          "t": "駅を選び、右のパネルの ↑ と ↓ で方向ごとの路線の並びを変更します。終点の路線番号はドラッグできます。凡例をクリックすると行や色を編集できます。"
        },
        {
          "t": "<b> ライブデータ</b>をオンにして 衝突の駅の赤いリングを 見て 地図上の遅い線でパルスする"
        },
        {
          "t": "共有する: <b>共有する</b> ボタンは,単一の保存を提示する <b>HTMLファイル</b> (誰にでも開きます,オフライン) または地図を開きます <b>ブラウザで</b> 温まる場所です <b>輸出 PNG/SVG</b> 絵を描き <b>時間表へ</b> 印刷可能なスケジュールに 地図を置きます.",
          "n": "削除は<code>Ctrl+Z</code>です.またMTR「から整った」ビルドでもです.⤢ ボタンは地図と画面に合致します."
        }
      ]
    },
    "settings": {
      "title": "設定:言語,時間,外観,更新",
      "lead": "設定は自動的に保存され,再起動で生き残ります.",
      "steps": [
        {
          "t": "<b>Language</b>:「Auto」はシステム言語に従います. RU, EN, DE, FR, PL, PT, CSが利用可能である. <b>タイムゾーン</b>:すべての時間は一度に再計算され,サーバーそのものがそれらをUTCで保存します."
        },
        {
          "t": "<b>MTR Servers</b> はアドレスリストです. サーバを切り替える場合,データを再充電します."
        },
        {
          "t": "<b>路標記</b>:各種類 (列車,電車,バス...) に対して,バッジの形状とその内にあるものを選択します 番号,アイコンまたは何もありません.マークはリスト,カード,ボードに表示されます."
        },
        {
          "t": "<b>サイドメニュー</b>から駅の時刻表、列車グラフ、エディター、設定を開けます。上部のボタンでメニューを折りたためます。"
        },
        {
          "t": "<b> 更新</b>:アプリは新しいバージョンをチェックします.「Betaバージョンを受信する」は以前から新しいものを与えますが,バグがある.「更新をチェックする」ボタンは手動でチェックを実行します."
        },
        {
          "t": "<b>Diagnostics</b> → —  Bug-reportファイル —  はバージョン,サーバー状態,最近のエラーを含むテキストファイルを保存します.パスワードや個人データを含まない."
        }
      ]
    },
    "trouble": {
      "title": "何かうまくいかないと",
      "lead": "一般的な状況とそれについてどう対処すべきか",
      "steps": [
        {
          "t": "<b>「MTR」.</b> 接続がない サーバが実行されているか確認し,設定で正しいアドレスが選択され,サーバーにウェブマップが有効になっている (マップはそのアドレスでブラウザで開く必要があります)."
        },
        {
          "t": "<b> ステーションリストは空です.</b> 起動後数秒かサーバースイッチ後 データはまだ読み込んでいる."
        },
        {
          "t": "<b> 時計は間違っています.</b> 設定の時間帯をチェックします:システムゾーンはデフォルトで使用されます.グラフはあなたの地元の午夜から午夜まで行われます."
        },
        {
          "t": "<b> 遅延は表示されません.</b> リアルタイムデータとともに提供されます.サーバーが長い間応答していない場合,アプリは古いスナップショットを表示し,』live』偏差を隠します."
        },
        {
          "t": "<b> 編集は消えた.</b> 編集とお気に入りは各サーバーで保存されます.作成したサーバーが同じサーバーで選択されていることを確認してください."
        },
        {
          "t": "<b> 何も助けられなかった.</b>「バグ報告ファイル」(設定 →診断) を保存し,「サポート」ボタンを介して送信する."
        }
      ]
    },
    "keys": {
      "title": "チットシート:マウスとホットキー",
      "lead": "グラフとボードの最も有用な組み合わせです",
      "steps": [
        {
          "t": "覚えておいてください",
          "n": "エディタには独自のキーがあります: <code>Ctrl+G</code> グループ, <code>Ctrl+D</code> 複製, <code>Del</code> 削除;ネットワークマップ上ではツール文字は <code>V L S T R O D A I</code> です."
        }
      ]
    }
  },
  "fig": {
    "MTR Servers": "MTRサーバー",
    "MTR online": "MTRオンライン",
    "Settings: server list": "設定:サーバーリスト",
    "+ New draft route": "+ 新しい経路草案",
    "Station search with suggestions": "ステーション検索 提案",
    "now": "今",
    "conflict": "紛争",
    "late": "遅刻",
    "early": "早期",
    "platform moved": "プラットフォームを移動",
    "edited by hand": "手で編集する",
    "Board of station Alpha": "アルファ駅のボード",
    "Red ring": "赤い指輪",
    "conflict: too close to another train": "衝突: 他の列車にあまりにも近い",
    "Amber": "アンバー",
    "the train is late": "電車は遅刻する",
    "Mint": "ミント",
    "arrives ahead of schedule": "予定より早く到着する",
    "Blue": "青い",
    "platform changed by hand": "手動で変更されたプラットフォーム",
    "Yellow dashes": "黄色い点",
    "you moved the time": "時間を変えた",
    "What the rings mean": "指輪の意味",
    "min": "年間",
    "↳ the reverse-direction trip (turnaround chain) moves along": "↳ 逆方向の旅 (回転鎖) が沿って移動する",
    "all trips": "すべての旅行",
    "platform": "プラットフォーム",
    "undo": "消す",
    "Ctrl+click": "Ctrl+click 年",
    "chain": "チェーン",
    "Dragging a train block": "列車ブロックを引っ張る",
    "Conflict found — suggestion:": "紛争の発見 —  提案:",
    "Shift L3 by 4 min": "L3は4分",
    "Apply": "適用する",
    "Highlight turnaround chain": "ハイライトターンアワーチェーン",
    "↩ Reset route edits": "↩ 経路編集を再設定",
    "Open route card": "オープンルートカード",
    "Context menu of a block": "ブロックの文脈メニュー",
    "Min. interval for a conflict": "紛争の最小期間",
    "3 min": "3分",
    "Platforms": "プラットフォーム",
    "Routes": "経路",
    "Sidebar filters": "サイドバーフィルター",
    "Overtake: L3 catches up with R1": "過剰摂取:L3はR1に追いつく",
    "Tip: move R1 3 min earlier": "提示: R1を3分前に移動する",
    "Train graph Alpha — Delta": "電車グラフ アルファ —  デルタ",
    "Reverse": "逆行",
    "Graph": "グラフ",
    "Draft from this": "この図から",
    "Reset edits": "リセット編集",
    "“!” conflict · dashes — manual edit · (+2) — live delay, min": "「!」衝突 · 図面 —  手動編集 · (+2) —  リアルタイム遅延, min",
    "Route card": "経路カード",
    "Name": "名前",
    "Number": "番号",
    "Color": "色",
    "Type": "タイプ",
    "Departure": "出発",
    "Interval": "インターバル",
    "Stops": "停止する",
    "Add a station…": "ステーションを追加する...",
    "Save": "保存する",
    "Cancel": "キャンセル",
    "Draft route form": "経路の草案表",
    "Whole network": "ネットワーク全体",
    "Favorites": "好きなもの",
    "Conflicts by station": "駅による紛争",
    "Delayed now": "遅れてる",
    "Largest average delay": "最大の平均遅延",
    "Fix by shifting": "変更によって修正",
    "The “Problem areas” tab": "「問題領域」タブ",
    "Quick-access bar: click to open, × to remove": "スピードアクセスバー:開くためにクリック ×削除する",
    "Notifications": "通知",
    "New platform conflicts": "新しいプラットフォームの衝突",
    "New delays": "新しい遅延",
    "Delay threshold": "遅延の限界",
    "Favorites only": "好きなだけ",
    "Notification settings": "通知設定",
    "Insert · Object · Text": "挿入する · 対象 · テキスト",
    "Departures": "出発",
    "Insert station schedule": "駅のスケジュールを挿入する",
    "Editor: printable station timetable": "編集者: 印刷可能な駅の時間表",
    "Build from MTR": "MTRから構築する",
    "Export PNG": "PNGを輸出する",
    "Share": "共有する",
    "Properties": "資産",
    "Network map (made-up)": "ネットワークマップ (作成)",
    "Share the map": "地図を共有する",
    "HTML file": "HTMLファイル",
    "One file: opens anywhere, even offline.": "1つのファイル: どこでも開きます オフラインでも",
    "Save HTML file": "HTMLファイルを保存する",
    "In a browser": "ブラウザで",
    "While the app runs, the tab refreshes itself.": "アプリが動いている間に タブが自己更新します",
    "Open in browser": "ブラウザで開く",
    "The Share dialog": "共有ダイアログ",
    "Route markers": "経路マーク",
    "Shape and content are set separately for each route type": "形と内容は,各ルート型ごとに別々に設定されます",
    "Route marker shapes": "経路マーカー形",
    "Language": "言語",
    "Time zone": "時間帯",
    "Interface": "インターフェイス",
    "☐ new look": "☐新しい外観",
    "Updates": "アップデート",
    "☐ beta builds": "☐ ベータビルド",
    "Diagnostics": "診断",
    "bug-report file": "バグ報告ファイル",
    "The Settings tab": "設定タブ",
    "zoom the board and graph": "ボードとグラフを拡大する",
    "shift all trips of a route": "経路のすべての行程を切り替える",
    "other platform": "他のプラットフォーム",
    "highlight turnaround chain": "ハイライトターンアワーチェーン",
    "clear highlight / selection": "明確なハイライト/選択",
    "undo / redo": "復元する",
    "en": "について",
    "Hotkeys": "ホットキー"
  }
});

window.Guide.addLang("es", {
  "ui": {
    "hint": "Guías paso a paso para principiantes: elige un tema, abre y sigue los pasos en orden.",
    "search": "Busca una guía...",
    "none": "No encontré nada, prueba otra palabra.",
    "steps": "pasos",
    "min": "por lo menos",
    "level": [
      "Comenzadores",
      "Intermedio",
      "Avanzado"
    ],
    "tip": "Tipos",
    "warn": "Importantes",
    "startHere": "Empieza aquí.",
    "order": "Se sugiere el orden: “Rápido inicio” → “Leer el tablero” → “Mover un viaje” → “Conflicto”. El resto según sea necesario."
  },
  "g": {
    "magic": {
      "title": "MAGIC MTR: mapa, llegadas y vinculación de cuenta",
      "lead": "Si el servidor de Minecraft tiene MAGIC MTR, la aplicación puede mostrar su mapa geográfico, el panel ampliado de llegadas y datos de cocheras y trenes.",
      "steps": [
        {
          "t": "Selecciona el servidor MTR y comprueba la dirección del panel en <b>Ajustes → MAGIC MTR</b>. De forma predeterminada usa el puerto <code>8088</code> del mismo servidor. Si el panel tiene otra dirección, pídesela al administrador."
        },
        {
          "t": "Abre el <b>Mapa geográfico</b>. Si hace falta otra pestaña, elige «Abrir en el navegador». Debajo de las llegadas habituales de la estación está <b>Las próximas 24 horas</b>. Las fichas de las líneas muestran cocheras y trenes si el servidor proporciona esos datos."
        },
        {
          "t": "Los datos públicos están disponibles sin iniciar sesión. Para vincular la cuenta, ejecuta <code>/magic auth</code> dentro del juego en el mismo servidor e introduce el código de seis dígitos en <b>Ajustes → MAGIC MTR</b>. Allí puedes consultar tus permisos de edición y desvincular la cuenta."
        }
      ]
    },
    "start": {
      "title": "Inicio rápido: conecte y abra su primer horario",
      "lead": "Necesitas un servidor de Minecraft con el módulo de Minecraft Transit Railway y su mapa web habilitado. La aplicación nunca cambia nada en el juego.",
      "steps": [
        {
          "t": "Encuentra la dirección del mapa web de tu servidor MTR. Si el servidor se ejecuta en tu propio ordenador, la dirección ya está en la lista: <code>http://localhost:8888</code>Para el servidor de otra persona, pide al administrador la dirección del mapa. <code>http://address:port</code>."
        },
        {
          "t": "Abra la pestaña <b>Settings</b> → <b>MTR Servers</b> bloque. Escriba la dirección en el campo, pulsa <b>+</b>, y luego seleccione el servidor en la lista desplegable de arriba.",
          "n": "La dirección localhost:8888 siempre está ahí y no se puede eliminar. El botón <b>−</b> elimina la dirección seleccionada de la lista."
        },
        {
          "t": "Cuando la línea de estado muestra <b>MTR online</b>, las estaciones y rutas se cargan; después de eso, la aplicación actualiza los datos por sí misma.",
          "n": "Si dice’ No conexión a MTR’ en su lugar, consulte la guía’ Si algo no funciona’."
        },
        {
          "t": "Abre la pestaña <b> estación </b> y comienza a escribir un nombre de estación. Haz clic en el que necesitas en la lista de sugerencias."
        },
        {
          "t": "Se ha hecho — el tablero de la estación aparece debajo del campo."
        }
      ]
    },
    "board": {
      "title": "Leyendo el tablero de la estación",
      "lead": "El tablero muestra cada tren que llega a la estación durante un día, clasificado por plataforma.",
      "steps": [
        {
          "t": "Seleccione una estación en el campo de búsqueda. El ☆ al lado la agrega a los favoritos."
        },
        {
          "t": "Un <b>row</b> es una plataforma, el <b> eje horizontal</b> es la hora del día de 00:00 a 24:00 (en su zona horaria). Un <b>block</b> es un tren: color de ruta, número y hora de llegada."
        },
        {
          "t": "El anillo alrededor de una cuadra dice el estado del viaje:"
        },
        {
          "t": "Coloque un bloque para ver una sugerencia de herramienta (ruta, tiempo, desviación, conflictos)."
        },
        {
          "t": "La barra lateral izquierda tiene filtros para plataformas, rutas y tipos de trenes. Zoom con los botones <b> + </b>/<b>−</b> o <code>Ctrl</code> + rueda del ratón sobre el tablero."
        },
        {
          "t": "El bloque de llegadas próximas enumera los trenes más cercanos y se actualiza.",
          "n": "“+2” junto a una hora es un retraso en vivo reportado por el servidor: cuántos minutos el tren está atrasado en el horario."
        }
      ]
    },
    "edit": {
      "title": "Mover un viaje a mano (garrar y soltar)",
      "lead": "Si los trenes se interponen entre sí, se puede arrastrar un viaje y ver el resultado instantáneamente. Las modificaciones solo se realizan dentro de la aplicación’ el juego no se cambia.",
      "steps": [
        {
          "t": "Presione el bloque del tren con el botón izquierdo del ratón y arrastre a la izquierda o a la derecha. El tiempo cambia y el bloque se vuelve amarillo y marcado, lo que significa “edited by hand”."
        },
        {
          "t": "Un tren que llega a la terminación vuelve atrás — que es una cadena “turnaround”. Cuando cambia un viaje, toda la cadena vinculada se mueve con ella, de lo contrario el cronograma se desvía. Para ver la cadena use <code>Ctrl</code> + haga clic en un bloque; <code>Esc</code> despeja el punto culminante."
        },
        {
          "t": "<code>Shift</code> + desplazamientos de arrasto <b> todos los </b> viajes de la ruta a la vez (también en dirección inversa)."
        },
        {
          "t": "<code>Alt</code> + arrastrar hacia arriba o hacia abajo mueve el tren a otra plataforma."
        },
        {
          "t": "¿Cambió de opinión? <code>Ctrl+Z</code> se deshace, <code>Ctrl+Y</code> se vuelve. El botón “Reset manual edits” bar lateral elimina cada cambio, y “Reset edits de esta ruta” en la tarjeta de ruta limpia sólo esa ruta."
        },
        {
          "t": "Un clic derecho en un bloque abre el menú de acción rápida: aceptar una sugerencia de conflicto, resaltar la cadena, restablecer las modificaciones de la ruta.",
          "n": "Lo mismo funciona en el gráfico del tren — sólo arrastre la línea del tren."
        }
      ]
    },
    "conflicts": {
      "title": "Los conflictos: cómo encontrarlos y solucionarlos",
      "lead": "Un conflicto es dos trenes en la misma plataforma demasiado cerca el uno del otro (o físicamente superpuestos).",
      "steps": [
        {
          "t": "Establezca el intervalo de <b> Min. para un control deslizante de conflicto</b> en la barra lateral (3 minutos por defecto)."
        },
        {
          "t": "En la tabla se trata de un anillo rojo alrededor de un bloque (la nueva interfaz también tiene una lista de “Conflicts” a la derecha con un botón “Resolve all” ), en el gráfico — marcadores rojos, y para toda la red — la pestaña “Problem areas”."
        },
        {
          "t": "Haga clic derecho en un bloque en conflicto → “Conflicto encontrado — sugerencia”: la aplicación indica en cuántos minutos cambiar el viaje. Presione <b>Apply</b>."
        },
        {
          "t": "En la pestaña “Áreas de problemas” pulsa <b>Fix cambiando </b> en una tarjeta de estación — la aplicación mueve los trenes posteriores uno por uno (cada uno por un máximo de 20 minutos)."
        },
        {
          "t": "Compruebe el resultado en la tabla. <code>Ctrl+Z</code>.",
          "n": "El cambio automático mueve cada viaje por sí solo y no alinea la cadena de giro, así que compruebe la dirección opuesta después."
        }
      ]
    },
    "graph": {
      "title": "El gráfico del tren",
      "lead": "El gráfico muestra cómo viajan los trenes entre dos estaciones. Ayuda a ver dónde los trenes se alcanzan y dónde los intervalos son demasiado largos o desiguales.",
      "steps": [
        {
          "t": "Abra la pestaña <b>Train graph</b>. Ingrese la estación A y la estación B (en la misma dirección, no necesariamente vecinos) y presione <b>Build graph</b>."
        },
        {
          "t": "Cómo leer: <b> vertical</b> — estaciones, <b> horizontal</b> — tiempo. Cada línea es un viaje."
        },
        {
          "t": "En la barra lateral: <b> viajes invertidos</b>, <b> rutas vecinas</b> (que corren solo una parte del tramo elegido), <b> conflictos</b>, <b> trenes tipos</b>, <b> estaciones en el gráfico</b> y zoom. Los botones al final de los filtros de la izquierda muestran u ocultan cada línea."
        },
        {
          "t": "Un marcador rojo es un conflicto. Hay dos tipos: “station” (dos trenes en una plataforma demasiado cerca) y “overtake” (líneas de trenes de la misma dirección cruzan entre las estaciones). <i>opuesto</i> El cruce de trenes es perfectamente normal."
        },
        {
          "t": "Arraste una línea para cambiar un viaje (las reglas <code>Shift</code> y <code>Ctrl</code> son las mismas que en el tablero). Un clic en una línea abre el viaje."
        }
      ]
    },
    "route": {
      "title": "Rutas y tarjeta de ruta",
      "lead": "La pestaña “Rutas” enumera cada línea del servidor. Desde allí se abre la tarjeta: el horario de un día completo de una ruta.",
      "steps": [
        {
          "t": "Abre la pestaña <b>Routes</b>. La lista se puede buscar por nombre, filtrar por tipo y fuente (real / borrador) y ordenar haciendo clic en un encabezado de columna. Las columnas a la derecha son estadísticas de retraso; se acumulan desde el momento en que se inicia la aplicación."
        },
        {
          "t": "Haga clic en una fila para abrir la tarjeta de ruta: paradas (el botón⧉ copia las coordenadas), el diagrama del tren y el horario."
        },
        {
          "t": "Cómo leer la tabla: un <b> columna</b> es un viaje, un <b>row</b> es una estación. Una célula muestra el tiempo planeado; la desviación en vivo es en paréntesis; <b>!</b> es un conflicto; los guiones significan una edición manual."
        },
        {
          "t": "Botones en el encabezado: ☆ (una ruta y su inverso van a favoritos como un par), “Ruta inversa”, “Abrir el gráfico del tren”, “Crear un borrador de ruta basado en este”, “Reset ediciones de esta ruta”."
        },
        {
          "t": "Para llevar un calendario en el juego copiar el <b>fórmula del calendario</b> El formato es <code>D+X*I</code>: <b>D</b> es la primera hora de salida, <b>X</b> es cuántas más salidas, <b>I</b> El tiempo es siempre UTC, como el servidor espera.",
          "n": "Un viaje desplazado a mano se enumera como una línea separada con su propio tiempo."
        }
      ]
    },
    "drafts": {
      "title": "Proyecto de ruta: probar una idea antes de construirla",
      "lead": "Una ruta de borrador sólo existe dentro de la aplicación. Participa en el tablero, la búsqueda de gráficos y conflictos, por lo que puede ver de antemano cómo una nueva línea afectará a la red.",
      "steps": [
        {
          "t": "Presione el <b>+ Nuevo proyecto de ruta</b> (el botón está en varias pestañas)."
        },
        {
          "t": "Rellenar el nombre, el número, el color y el tipo."
        },
        {
          "t": "En el bloque <b>Stops</b> comienza a escribir un nombre de la estación y escoge de la lista. Agregue las paradas en orden. Los tiempos de estancia y las piernas se sugieren automáticamente y se pueden editar."
        },
        {
          "t": "Establezca la hora de salida de la primera estación.Si también ingresa un <b>interval</b> (<code>HH:MM:SS</code>, por ejemplo <code>02:00:00</code>), se generan viajes para todo el día en ese paso."
        },
        {
          "t": "Presione <b>Save</b>. La ruta aparece en la lista marcada como “draft”. Se pueden añadir o eliminar viajes individuales en la tarjeta de ruta."
        },
        {
          "t": "Un atajo: en una tarjeta de ruta real presione’ Crea un borrador de ruta basado en este “”  — se copian todas las paradas y tiempos de las piernas, solo se ajustan.",
          "n": "Para construir la línea de verdad, usa la fórmula del calendario de la tarjeta."
        }
      ]
    },
    "problems": {
      "title": "Áreas problemáticas: resumen de toda la red",
      "lead": "Esta pestaña recopila lo que necesita atención: estaciones con conflictos y rutas que tardan.",
      "steps": [
        {
          "t": "Abre la pestaña <b>Problem areas</b>. El interruptor en la parte superior limita el resumen a toda la red o solo a los favoritos."
        },
        {
          "t": "Secciones: <b>conflicto por estación</b>, <b>conflicto por ruta</b>, <b> — Deterrado ahora — </b> y <b>el mayor retraso promedio</b>."
        },
        {
          "t": "Un clic en una estación abre su tabla, un clic en una ruta abre su tarjeta. <b>Corrección por desplazamiento</b> botón (véase “Conflicto” )."
        },
        {
          "t": "Los datos se acumulan mientras trabajas: la aplicación analiza las estaciones en segundo plano, por lo que el resumen se completa un par de minutos después del lanzamiento."
        }
      ]
    },
    "favorites": {
      "title": "Favoritos: acceso rápido",
      "lead": "Las estaciones y rutas que a menudo necesitas se pueden fijar y abrir en un solo clic.",
      "steps": [
        {
          "t": "Pulsa ☆ a la izquierda de un nombre en <b>Estaciones y líneas</b>. Los <b>favoritos</b> suben al inicio."
        },
        {
          "t": "Los favoritos están en el menú lateral. Pulsa × para quitar un elemento."
        },
        {
          "t": "Se añade una ruta como un <b>pair</b> con su dirección inversa; eliminando uno se eliminan ambos."
        },
        {
          "t": "Los favoritos pertenecen a un servidor: después de cambiar de servidor sólo se muestran sus estaciones.",
          "n": "Las notificaciones y las áreas de problemas se pueden limitar a los favoritos."
        }
      ]
    },
    "notifications": {
      "title": "Notificaciones sobre conflictos y retrasos",
      "lead": "La aplicación puede advertirte mientras estás ocupado en otra ventana.",
      "steps": [
        {
          "t": "Abre el bloque <b>Configuraciones </b> → <b> Notificaciones </b>."
        },
        {
          "t": "Encienda lo que necesita: notificaciones sobre nuevos conflictos de plataformas y nuevos retrasos."
        },
        {
          "t": "Para evitar el interruptor de ruido en “Sólo favoritos” y establecer la pausa entre las notificaciones.",
          "n": "Si el sistema bloquea las notificaciones aparece una pista en el bloque — permítelo en las configuraciones del sistema."
        }
      ]
    },
    "boards": {
      "title": "Editor: un horario de la estación impresible",
      "lead": "La pestaña “Editor” → “Timetable” es un lienzo para un cronograma impresible como los que cuelgan en paradas: el cronograma se inserta con un botón, el resto se organiza usted mismo.",
      "steps": [
        {
          "t": "Abrir el <b>Editor</b> y elegir el modo <b>Timetable</b>."
        },
        {
          "t": "Selecciona una estación y pulsa <b>Insertar horario de estación</b>. Para una sola línea, elige el sentido e inserta las salidas desde la primera estación."
        },
        {
          "t": "Toner la tabla: <b>Columnas</b> (arriba, salida, línea, color de ruta, destino, plataforma) → “Inserir columnas”; <b>Filters</b>; número de secciones; tamaño de fuente; espacio entre horas; lenguaje de lienzo."
        },
        {
          "t": "Añadir decoración con los botones <b>Insert</b>: texto, cuadrado, círculo, triángulo, línea, imagen, esquema de estación. Cada objeto se puede arrastrar, girar por el mango de esquina (<code>Shift</code> — 45° pasos) y cambiar en el panel “Object”: color, alineación, capas, grupo (<code>Ctrl+G</code>), copia (<code>Ctrl+D</code>), estilo de línea, opacidad."
        },
        {
          "t": "Texto: elija una fuente de la lista de búsqueda (★ para favoritos); el botón “PC fonts” añade las instaladas en su sistema; luego tamaño, negrita, alineación."
        },
        {
          "t": "Las celdas de la tabla se pueden editar a mano — sus ediciones se mantienen y sobreviven a una tabla reconstruida."
        },
        {
          "t": "Cuando esté terminado: <b>Export PNG</b> (1×, 2× o 4×), copia en el clipboard, guarde como predefinido o crea un texto <b>share code</b> — que puede enviar a un amigo que lo pega a través de “Import code”.",
          "n": "Mejora el lienzo con <code>Ctrl</code> + rueda o los botones +/−. <code>Ctrl+Z</code> / <code>Ctrl+Y</code>."
        }
      ]
    },
    "scheme": {
      "title": "Mapa de red: dibujar un diagrama de líneas",
      "lead": "El editor de mapas construye un diagrama de líneas de metro o tranvía a partir de los datos del servidor, luego le permite pulirlo a mano y compartirlo.",
      "steps": [
        {
          "t": "Abre <b>Mapa de red</b> desde el menú lateral. Usa ＋ junto a la lista para añadir mapas con sus propios ajustes."
        },
        {
          "t": "Presiones <b>Tipos de rutas</b> y marcar lo que dibujar. <b>Construir desde MTR</b> — Las estaciones y las líneas se trazan por coordenadas reales."
        },
        {
          "t": "Si el mapa ya existe, antes de reconstruir la aplicación muestra lo que se añadirá, eliminará o cambiará de nombre."
        },
        {
          "t": "Polira el resultado con las herramientas de la izquierda (los botones muestran sus teclas de acceso): <code>V</code> seleccionar, <code>L</code> línea, <code>S</code> estación, <code>T</code> transferencia, <code>R</code>/<code>O</code>/<code>D</code> formas, <code>A</code> texto, <code>I</code> icono. arrastrar estaciones y nodos; un doble clic en una línea agrega un punto; arrastrar en el espacio vacío selecciona con un marco."
        },
        {
          "t": "Selecciona una estación y usa ↑ y ↓ a la derecha para ordenar las líneas en cada lado. Puedes arrastrar los números de línea en las terminales. Haz clic en la leyenda para editar filas y colores."
        },
        {
          "t": "Encienda el <b> Live data</b> para ver anillos rojos en las estaciones con conflictos y pulsando en líneas tardías justo en el mapa."
        },
        {
          "t": "Para compartir: el botón <b>Share</b> ofrece guardar un solo archivo <b>HTML</b> (abierto para cualquier persona, fuera de línea) o abrir el mapa <b> en un navegador </b> donde se actualiza. <b>Export PNG/SVG</b> da una imagen y <b>To timetable</b> coloca el mapa en el calendario impresible.",
          "n": "Lo que se hace es <code>Ctrl+Z</code>El botón⤢ se ajusta al mapa a la pantalla."
        }
      ]
    },
    "settings": {
      "title": "Configuración: idioma, tiempo, aspecto, actualizaciones",
      "lead": "Las configuraciones se guardan automáticamente y sobreviven a un reinicio.",
      "steps": [
        {
          "t": "<b>Lenguaje</b>: “Auto” sigue el lenguaje del sistema; RU, EN, DE, FR, PL, PT y CS están disponibles. <b>Zona horaria</b>: todos los tiempos se recalcan a la vez, mientras que el propio servidor los almacena en UTC."
        },
        {
          "t": "<b>MTR Servers</b> es la lista de direcciones (ver “Quick start” ). Cambiar un servidor recarga los datos."
        },
        {
          "t": "<b>Marcadores de ruta</b>: para cada tipo (treno, tranvía, autobús...) seleccione la forma de la insignia y lo que hay dentro — un número, un icono o nada."
        },
        {
          "t": "Desde el <b>menú lateral</b> puedes abrir el panel de estación, el gráfico, los editores y los ajustes. El botón superior pliega el menú."
        },
        {
          "t": "<b> Actualizaciones</b>: la aplicación misma verifica las nuevas versiones; — Receive beta versiones — da cosas nuevas antes pero con posibles errores."
        },
        {
          "t": "<b>Diagnostics</b> → “Bug-report file” guarda un archivo de texto con la versión, el estado del servidor y errores recientes. No contiene contraseñas o datos personales — adjunta a un informe de errores libremente."
        }
      ]
    },
    "trouble": {
      "title": "Si algo no funciona",
      "lead": "Situaciones comunes y qué hacer al respecto.",
      "steps": [
        {
          "t": "<b> “No hay conexión a MTR”.</b> Compruebe que el servidor está funcionando, la dirección correcta se selecciona en Configuraciones, y el mapa web está habilitado en el servidor (el mapa debe abrirse en un navegador en esa dirección)."
        },
        {
          "t": "<b> La lista de estaciones está vacía. </b> Espera unos segundos después del lanzamiento o un interruptor de servidor — los datos todavía se están cargando."
        },
        {
          "t": "<b>Los tiempos parecen incorrectos. </b> Verifique el fuso horario en Configuraciones: el fuso de sistema se utiliza por defecto. Los gráficos se ejecutan desde la medianoche local hasta la medianoche."
        },
        {
          "t": "<b> Los retrasos no son visibles. </b> Vengan con los datos en vivo. Si el servidor no ha respondido durante mucho tiempo, la aplicación muestra una vieja instantánea y oculta la desviación’ live’."
        },
        {
          "t": "<b> Las modificaciones desaparecieron. </b> Las modificaciones y los favoritos se almacenan por servidor; asegúrese de que el mismo servidor se selecciona donde las hizo."
        },
        {
          "t": "<b> Nada ayudó.</b> Guardar el archivo de informe de errores — (Settings → Diagnostics) y enviarlo a través del botón — Support — ."
        }
      ]
    },
    "keys": {
      "title": "Ficha de engaño: ratón y teclas calientes",
      "lead": "Las combinaciones más útiles en la tabla y el gráfico.",
      "steps": [
        {
          "t": "Ten esto en cuenta:",
          "n": "El editor tiene sus propias claves: grupo <code>Ctrl+G</code>, duplicado <code>Ctrl+D</code>, borrado <code>Del</code>; en el mapa de red las letras de herramienta <code>V L S T R O D A I</code>."
        }
      ]
    }
  },
  "fig": {
    "MTR Servers": "Los servidores MTR",
    "MTR online": "MTR en línea",
    "Settings: server list": "Configuración: lista de servidores",
    "+ New draft route": "+ Nuevo proyecto de ruta",
    "Station search with suggestions": "Busca en la estación con sugerencias",
    "now": "Ahora .",
    "conflict": "El conflicto",
    "late": "tarde",
    "early": "temprano",
    "platform moved": "plataforma movida",
    "edited by hand": "editado a mano",
    "Board of station Alpha": "Junta de la estación Alfa",
    "Red ring": "Anillo rojo",
    "conflict: too close to another train": "conflicto: demasiado cerca de otro tren",
    "Amber": "Amber",
    "the train is late": "El tren se retrasa.",
    "Mint": "La menta",
    "arrives ahead of schedule": "llega antes de lo previsto",
    "Blue": "El azul",
    "platform changed by hand": "plataforma cambiada a mano",
    "Yellow dashes": "Marcas amarillas",
    "you moved the time": "- ¿ Qué ? - ¿ Qué ?",
    "What the rings mean": "Lo que significan los anillos",
    "min": "por lo menos",
    "↳ the reverse-direction trip (turnaround chain) moves along": "↳ el viaje en dirección inversa (cadena de giro) se mueve a lo largo",
    "all trips": "todos los viajes",
    "platform": "plataforma",
    "undo": "deshacerse",
    "Ctrl+click": "Ctrl+click de la Unión Europea",
    "chain": "la cadena",
    "Dragging a train block": "Traer un bloque de tren",
    "Conflict found — suggestion:": "Conflict encontró sugerencia:",
    "Shift L3 by 4 min": "Cambio L3 por 4 min",
    "Apply": "Aplicación",
    "Highlight turnaround chain": "Enseñala la cadena de giro",
    "↩ Reset route edits": "↩ Rediseñar las modificaciones de la ruta",
    "Open route card": "Tarjeta de ruta abierta",
    "Context menu of a block": "Menú de contexto de un bloque",
    "Min. interval for a conflict": "Intervalo mínimo para un conflicto",
    "3 min": "3 minutos",
    "Platforms": "Las plataformas",
    "Routes": "Rutas",
    "Sidebar filters": "Filtros de barra lateral",
    "Overtake: L3 catches up with R1": "Superadmisión: L3 alcanza a R1",
    "Tip: move R1 3 min earlier": "Consejo: mover R1 3 minutos antes",
    "Train graph Alpha — Delta": "Gráfico del tren Alfa — Delta",
    "Reverse": "Reversa",
    "Graph": "Gráfico",
    "Draft from this": "Proyecto de este",
    "Reset edits": "Modificaciones de restablecimiento",
    "“!” conflict · dashes — manual edit · (+2) — live delay, min": "“!” conflicto · barras — edición manual · (+2) — retraso en vivo, min",
    "Route card": "Tarjeta de ruta",
    "Name": "Nombre",
    "Number": "Número",
    "Color": "El color",
    "Type": "Tipo",
    "Departure": "La salida",
    "Interval": "Intervalo",
    "Stops": "Se detiene",
    "Add a station…": "Añadir una estación...",
    "Save": "Salvación",
    "Cancel": "Cancelación",
    "Draft route form": "Formulario de proyecto de ruta",
    "Whole network": "Toda la red",
    "Favorites": "Los favoritos",
    "Conflicts by station": "Los conflictos por estación",
    "Delayed now": "Ya se ha retrasado.",
    "Largest average delay": "El mayor retraso medio",
    "Fix by shifting": "Corrección por desplazamiento",
    "The “Problem areas” tab": "La pestaña “Zonas de problemas”",
    "Quick-access bar: click to open, × to remove": "Barra de acceso rápido: haga clic para abrir, × para eliminar",
    "Notifications": "Notificaciones",
    "New platform conflicts": "Nuevos conflictos de plataformas",
    "New delays": "Nuevos retrasos",
    "Delay threshold": "Térmico de retraso",
    "Favorites only": "Sólo los favoritos",
    "Notification settings": "Configuración de notificación",
    "Insert · Object · Text": "Insertar · Objeto · Texto",
    "Departures": "Las salidas",
    "Insert station schedule": "Insertar el horario de la estación",
    "Editor: printable station timetable": "Editor: horario de la estación impresora",
    "Build from MTR": "Construir desde MTR",
    "Export PNG": "Exportación de PNG",
    "Share": "Compartir",
    "Properties": "Propiedades",
    "Network map (made-up)": "Mapa de red (fabricado)",
    "Share the map": "Compartir el mapa",
    "HTML file": "Archivo HTML",
    "One file: opens anywhere, even offline.": "Un archivo: se abre en cualquier lugar, incluso fuera de línea.",
    "Save HTML file": "Guardar el archivo HTML",
    "In a browser": "En un navegador",
    "While the app runs, the tab refreshes itself.": "Mientras la aplicación se ejecuta, la pestaña se actualiza.",
    "Open in browser": "Abierto en el navegador",
    "The Share dialog": "El diálogo Compartir",
    "Route markers": "Indicadores de ruta",
    "Shape and content are set separately for each route type": "La forma y el contenido se establecerán por separado para cada tipo de ruta",
    "Route marker shapes": "Las formas del marcador de ruta",
    "Language": "Lenguaje",
    "Time zone": "Zona horaria",
    "Interface": "Interfaz",
    "☐ new look": "☐ nueva apariencia",
    "Updates": "Actualizaciones",
    "☐ beta builds": "☐ Edificios beta",
    "Diagnostics": "Los diagnósticos",
    "bug-report file": "archivo de error",
    "The Settings tab": "La pestaña Configuración",
    "zoom the board and graph": "acercar la tabla y el gráfico",
    "shift all trips of a route": "cambiar todos los viajes de una ruta",
    "other platform": "otras plataformas",
    "highlight turnaround chain": "cadena de redirección de resonancia",
    "clear highlight / selection": "resaltación clara / selección",
    "undo / redo": "deshacerse",
    "en": "en el",
    "Hotkeys": "Las llaves calientes"
  }
});
