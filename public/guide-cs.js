(function () {
  window.Guide.addLang("cs", {
    ui: {
      hint: "Návody krok za krokem pro začátečníky: vyberte téma, otevřete ho a postupujte podle kroků. Všechny obrázky používají vymyšlená data.",
      search: "Najít návod…",
      none: "Nic nenalezeno. Zkuste jiné slovo.",
      steps: "kroků",
      min: "min",
      level: ["Pro začátečníky", "Střední úroveň", "Pokročilí"],
      tip: "Tip",
      warn: "Důležité",
      startHere: "Začněte zde",
      order: "Doporučené pořadí: „Rychlý start“ → „Jak číst tabuli“ → „Posunout spoj“ → „Konflikty“. Zbytek podle potřeby."
    },
    g: {
      magic: {
        "title": "MAGIC MTR: mapa, příjezdy a propojení účtu",
        "lead": "Pokud je na serveru Minecraft nainstalovaný MAGIC MTR, aplikace může zobrazit geografickou mapu, rozšířenou tabuli příjezdů a údaje o depech a vlacích.",
        "steps": [
          {
            "t": "Vyberte server MTR a v části <b>Nastavení → MAGIC MTR</b> zkontrolujte adresu panelu. Ve výchozím nastavení se používá port <code>8088</code> na stejném hostiteli. Pokud panel používá jinou adresu, vyžádejte si ji od správce."
          },
          {
            "t": "Otevřete <b>Geografickou mapu</b>. V případě potřeby zvolte „Otevřít v prohlížeči“. Pod běžnými příjezdy stanice najdete <b>Následujících 24 hodin</b>. Karta linky obsahuje údaje o depech a vlacích, pokud je server poskytuje."
          },
          {
            "t": "Veřejná data jsou dostupná bez přihlášení. Pro propojení účtu spusťte <code>/magic auth</code> ve hře na stejném serveru a zadejte šestimístný kód do <b>Nastavení → MAGIC MTR</b>. Tam lze ověřit právo upravovat mapu a účet odpojit."
          }
        ]
      },
      start: {
        title: "Rychlý start: připojení a první jízdní řád",
        lead: "Potřebujete Minecraft server s modem Minecraft Transit Railway a zapnutou webovou mapou. Aplikace ve hře nic nemění — data jen čte a zobrazuje je přehledněji.",
        steps: [
          { t: "Zjistěte adresu webové mapy svého MTR serveru. Pokud server běží na vašem počítači, adresa už v seznamu je: <code>http://localhost:8888</code>. U cizího serveru se zeptejte správce na adresu mapy — vypadá jako <code>http://adresa:port</code>." },
          { t: "Otevřete záložku <b>Nastavení</b> → blok <b>MTR servery</b>. Zadejte adresu do pole, stiskněte <b>+</b> a poté vyberte server v rozbalovacím seznamu nahoře.", n: "Adresa localhost:8888 je v seznamu vždy a nelze ji odstranit. Tlačítko <b>−</b> smaže vybranou adresu ze seznamu." },
          { t: "Počkejte několik sekund. Když stavový řádek ukáže <b>MTR online</b>, stanice a linky jsou načteny; poté aplikace data obnovuje sama.", n: "Pokud se místo toho zobrazí „Žádné spojení s MTR“, viz návod „Když něco nefunguje“." },
          { t: "Otevřete záložku <b>Jízdní řád stanice</b> a začněte psát název stanice. Klikněte na tu správnou v seznamu návrhů." },
          { t: "Hotovo — pod polem se objeví tabule stanice. Jak ji číst, vysvětluje další návod." }
        ]
      },
      board: {
        title: "Jak číst tabuli stanice",
        lead: "Tabule ukazuje všechny vlaky, které během dne přijíždějí do stanice, seřazené podle nástupišť.",
        steps: [
          { t: "Vyberte stanici v poli vyhledávání. Hvězdička ☆ vedle něj ji přidá do oblíbených." },
          { t: "<b>Řádek</b> je nástupiště, <b>vodorovná osa</b> je denní doba od 00:00 do 24:00 (ve vašem časovém pásmu). <b>Blok</b> je jeden vlak: barva linky, číslo a čas příjezdu. Značka „teď“ ukazuje aktuální okamžik." },
          { t: "Prstenec kolem bloku říká, v jakém stavu je spoj:" },
          { t: "Najetím na blok zobrazíte bublinu (linka, čas, odchylka, konflikty). Kliknutí na blok otevře kartu spoje, kliknutí na název linky otevře kartu linky." },
          { t: "Levý postranní panel má filtry nástupišť, linek a typů vlaků. Zvětšujte tlačítky <b>+</b>/<b>−</b> nebo <code>Ctrl</code> + kolečkem myši nad tabulí. „Obnovit filtry“ vrátí vše zpět." },
          { t: "Blok „Nejbližší příjezdy“ uvádí nejbližší vlaky a obnovuje se sám. Zelená tečka u vyhledávacího pole znamená, že je zapnuto živé obnovování.", n: "„+2“ vedle času je živé zpoždění hlášené serverem: o kolik minut vlak mešká." }
        ]
      },
      edit: {
        title: "Posunout spoj ručně (přetažením)",
        lead: "Když si vlaky překážejí, můžete spoj přetáhnout a hned vidíte výsledek. Úpravy žijí jen v aplikaci — hra se nemění. Vzorec jízdního řádu (viz „Linky a karta linky“) pomůže přenést výsledek do hry.",
        steps: [
          { t: "Stiskněte blok vlaku levým tlačítkem myši a táhněte doleva nebo doprava. Čas se změní a blok zežloutne a bude čárkovaný, což znamená „upraveno ručně“. Při tažení vidíte posun v minutách." },
          { t: "Obrat řeší aplikace za vás. Vlak, který dojede na konečnou, jede zpět — to je jeden „řetěz obratu“. Když posunete spoj, posune se celý navázaný řetěz, jinak by se jízdní řád rozjel. Řetěz zobrazíte pomocí <code>Ctrl</code>+klik na blok; <code>Esc</code> zvýraznění zruší." },
          { t: "<code>Shift</code> + tažení posune <b>všechny</b> spoje linky najednou (i opačný směr)." },
          { t: "<code>Alt</code> + tažení nahoru či dolů přesune vlak na jiné nástupiště." },
          { t: "Rozmysleli jste si to? <code>Ctrl+Z</code> vrací zpět, <code>Ctrl+Y</code> znovu. Tlačítko „Zrušit ruční úpravy“ v postranním panelu odstraní všechny posuny a „Zrušit úpravy této linky“ v kartě linky vymaže jen tuto linku." },
          { t: "Pravé tlačítko na bloku otevře menu rychlých akcí: přijmout návrh řešení konfliktu, zvýraznit řetěz, zrušit úpravy linky.", n: "Totéž funguje na vlakovém diagramu — stačí přetáhnout čáru vlaku." }
        ]
      },
      conflicts: {
        title: "Konflikty: jak je najít a opravit",
        lead: "Konflikt jsou dva vlaky na stejném nástupišti příliš blízko u sebe (nebo se fyzicky překrývají). Dvojice obratu téže linky se nepočítají.",
        steps: [
          { t: "Nastavte přísnost: posuvník <b>Min. interval pro konflikt</b> v postranním panelu (výchozí 3 minuty). Čím větší hodnota, tím více konfliktů se najde." },
          { t: "Najděte problém. Na tabuli je to červený prstenec kolem bloku (nové rozhraní má vpravo i seznam „Konflikty“ s tlačítkem „Vyřešit vše“), na diagramu červené značky a pro celou síť záložka „Problémová místa“." },
          { t: "Klikněte pravým tlačítkem na blok v konfliktu → „Nalezen konflikt — návrh“: aplikace řekne, o kolik minut spoj posunout. Stiskněte <b>Použít</b>." },
          { t: "Konfliktů je hodně? Na záložce „Problémová místa“ stiskněte u karty stanice <b>Opravit posunem</b> — aplikace posouvá pozdější vlaky jeden po druhém (každý nejvýše o 20 minut)." },
          { t: "Zkontrolujte výsledek na tabuli. Nelíbí se vám? Stiskněte <code>Ctrl+Z</code>.", n: "Automatický posun posouvá každý spoj zvlášť a nesrovnává řetěz obratu, proto potom zkontrolujte opačný směr." }
        ]
      },
      graph: {
        title: "Vlakový diagram",
        lead: "Diagram ukazuje, jak vlaky jedou mezi dvěma stanicemi. Pomáhá vidět, kde se vlaky dohánějí a kde jsou intervaly příliš dlouhé nebo nerovnoměrné.",
        steps: [
          { t: "Otevřete záložku <b>Vlakový diagram</b>. Zadejte stanici A a stanici B (na stejném směru, nemusí být sousední) a stiskněte <b>Vytvořit diagram</b>. Tlačítko ⇄ vymění A a B." },
          { t: "Jak číst: <b>svisle</b> jsou stanice, <b>vodorovně</b> čas. Každá čára je jeden spoj. Čím strmější čára, tím rychlejší vlak; vodorovný kus je stání ve stanici." },
          { t: "V postranním panelu: <b>spoje opačným směrem</b>, <b>sousední linky</b> (jedoucí jen část zvoleného úseku), <b>konflikty</b>, <b>typy vlaků</b>, <b>stanice v diagramu</b> a zvětšení. Tlačítky dole v levém panelu filtrů zobrazíte nebo skryjete jednotlivé linky." },
          { t: "Červená značka je konflikt. Jsou dva druhy: „stanice“ (dva vlaky na jednom nástupišti příliš blízko) a „předjíždění“ (čáry vlaků stejného směru se kříží mezi stanicemi). Najetím zobrazíte problém a návrh řešení. Křížení čar vlaků <i>opačných</i> směrů je naprosto normální." },
          { t: "Přetažením čáry posunete spoj (pravidla pro <code>Shift</code> a <code>Ctrl</code> jsou stejná jako na tabuli). Kliknutí na čáru otevře spoj. Tenké spojnice ukazují obrat: kde jeden spoj končí a opačný začíná." }
        ]
      },
      route: {
        title: "Linky a karta linky",
        lead: "Záložka „Linky“ uvádí všechny linky serveru. Odtud otevřete kartu: celodenní jízdní řád linky.",
        steps: [
          { t: "Otevřete záložku <b>Linky</b>. Seznam lze hledat podle názvu, filtrovat podle typu a zdroje (skutečná / zkušební) a řadit kliknutím na záhlaví sloupce. Sloupce vpravo jsou statistiky zpoždění; sbírají se od spuštění aplikace." },
          { t: "Kliknutím na řádek otevřete kartu linky: zastávky (tlačítko ⧉ zkopíruje souřadnice), schéma složení vlaku a jízdní řád." },
          { t: "Jak číst tabulku: <b>sloupec</b> je jeden spoj, <b>řádek</b> je stanice. Buňka ukazuje plánovaný čas; živá odchylka je v závorce; <b>!</b> je konflikt; čárky znamenají ruční úpravu. Zpoždění se zobrazuje jen u stanic, kam vlak ještě nedojel." },
          { t: "Tlačítka v záhlaví: ☆ (linka a její opačný směr se přidají do oblíbených jako dvojice), „Opačný směr“, „Otevřít vlakový diagram“, „Vytvořit zkušební linku podle této“, „Zrušit úpravy této linky“." },
          { t: "Pro přenos jízdního řádu do hry zkopírujte <b>vzorec jízdního řádu</b> (tlačítko ⧉). Formát je <code>D+X*I</code>: <b>D</b> je čas prvního odjezdu, <b>X</b> kolik dalších odjezdů, <b>I</b> interval. Čas je vždy UTC, jak server očekává.", n: "Ručně posunutý spoj je uveden jako samostatný řádek s vlastním časem." }
        ]
      },
      drafts: {
        title: "Zkušební linka: vyzkoušejte nápad před stavbou",
        lead: "Zkušební linka existuje jen v aplikaci. Účastní se tabule, diagramu i hledání konfliktů, takže předem uvidíte, jak nová linka ovlivní síť.",
        steps: [
          { t: "Stiskněte <b>+ Nová zkušební linka</b> (tlačítko je na několika záložkách). Otevře se formulář." },
          { t: "Vyplňte název, číslo, barvu a typ. Depo je volitelné." },
          { t: "V bloku <b>Zastávky</b> začněte psát název stanice a vyberte ji ze seznamu. Zastávky přidávejte popořadě. Doba stání a jízdy mezi nimi se navrhnou automaticky a lze je upravit." },
          { t: "Nastavte čas odjezdu z první stanice. Pokud zadáte i <b>interval</b> (<code>HH:MM:SS</code>, např. <code>02:00:00</code>), spoje se vygenerují na celý den v tomto kroku." },
          { t: "Stiskněte <b>Uložit</b>. Linka se objeví v seznamu s označením „zkušební“. Jednotlivé spoje lze přidávat či odebírat v kartě linky." },
          { t: "Zkratka: v kartě skutečné linky stiskněte „Vytvořit zkušební linku podle této“ — zkopírují se všechny zastávky a časy jízd, vy je jen upravíte.", n: "Zkušební linky se do hry nedostanou. Pro skutečnou stavbu linky použijte vzorec jízdního řádu z karty." }
        ]
      },
      problems: {
        title: "Problémová místa: přehled celé sítě",
        lead: "Tato záložka shromažďuje, co vyžaduje pozornost: stanice s konflikty a linky, které jezdí se zpožděním.",
        steps: [
          { t: "Otevřete záložku <b>Problémová místa</b>. Přepínač nahoře omezuje přehled na celou síť nebo jen na oblíbené." },
          { t: "Sekce: <b>konflikty podle stanic</b>, <b>konflikty podle linek</b>, <b>„Právě zpožděné“</b> a <b>největší průměrné zpoždění</b>. Linka a její opačný směr se ukazují jako jedna karta — je to tentýž vlak na obratu." },
          { t: "Kliknutí na stanici otevře její tabuli, kliknutí na linku její kartu. Karta stanice má tlačítko <b>Opravit posunem</b> (viz „Konflikty“)." },
          { t: "Data se hromadí během práce: aplikace analyzuje stanice na pozadí, takže přehled je plnější několik minut po spuštění. Tlačítko „Skenovat znovu“ v novém rozhraní spustí analýzu znovu." }
        ]
      },
      favorites: {
        title: "Oblíbené: rychlý přístup",
        lead: "Stanice a linky, které potřebujete často, můžete připnout a otevřít jedním kliknutím.",
        steps: [
          { t: "Klikněte na ☆ vlevo od názvu v části <b>Stanice a linky</b>. <b>Oblíbené</b> se zobrazí nahoře." },
          { t: "Oblíbené položky najdete v postranní nabídce. Křížek × položku odebere." },
          { t: "Linka se přidá jako <b>dvojice</b> s opačným směrem; odebráním jedné se odeberou obě." },
          { t: "Oblíbené patří serveru: po přepnutí serveru se zobrazí jen jeho stanice.", n: "Upozornění a „Problémová místa“ lze omezit jen na oblíbené." }
        ]
      },
      notifications: {
        title: "Upozornění na konflikty a zpoždění",
        lead: "Aplikace vás může upozornit, i když pracujete v jiném okně.",
        steps: [
          { t: "Otevřete <b>Nastavení</b> → blok <b>Upozornění</b>." },
          { t: "Zapněte, co potřebujete: upozornění na nové konflikty nástupišť a nová zpoždění. U zpoždění zvolte práh v minutách." },
          { t: "Aby upozornění nerušila, zapněte „Jen oblíbené“ a nastavte pauzu mezi upozorněními.", n: "Pokud systém upozornění blokuje, pod blokem se objeví nápověda — povolte je v nastavení systému." }
        ]
      },
      boards: {
        title: "Editor: tisknutelný jízdní řád stanice",
        lead: "Záložka „Editor“ → „Jízdní řád“ je plátno pro tisknutelný řád, jaký visí na zastávkách: řád se vloží tlačítkem, zbytek si uspořádáte sami.",
        steps: [
          { t: "Otevřete <b>Editor</b> a zvolte režim <b>Jízdní řád</b>. Vyberte velikost listu (A4 na výšku, A4 na šířku nebo vlastní) a barvu pozadí." },
          { t: "Vyberte stanici a klikněte na <b>Vložit jízdní řád stanice</b>. Pro jednu linku vyberte směr a vložte odjezdy z první stanice." },
          { t: "Upravte tabulku: <b>Sloupce</b> (příjezd, odjezd, linka, barva linky, cíl, nástupiště) → „Vložit sloupce“; <b>Filtry</b>; počet sekcí; velikost písma; mezera mezi hodinami; jazyk plátna." },
          { t: "Přidejte výzdobu tlačítky <b>Vložit</b>: text, čtverec, kruh, trojúhelník, čára, obrázek, schéma stanice. Každý objekt lze přetahovat, otáčet rohovým úchytem (<code>Shift</code> — kroky po 45°) a měnit v panelu „Objekt“: barva, zarovnání, vrstvy, skupina (<code>Ctrl+G</code>), kopie (<code>Ctrl+D</code>), styl čáry, průhlednost." },
          { t: "Text: vyberte písmo ze seznamu s vyhledáváním (★ pro oblíbená); tlačítko „Písma z PC“ přidá ta, která máte v systému; pak velikost, tučné, zarovnání." },
          { t: "Buňky tabulky lze upravovat ručně — vaše úpravy se uchovají a přežijí přestavbu tabulky. Tlačítko „Přizpůsobit list tabulce“ upraví velikost listu." },
          { t: "Až skončíte: <b>Exportovat PNG</b> (1×, 2× nebo 4×), zkopírovat do schránky, uložit jako předvolbu nebo vytvořit <b>sdílecí kód</b> — text, který pošlete kamarádovi a ten ho vloží přes „Importovat kód“.", n: "Plátno zvětšíte pomocí <code>Ctrl</code> + kolečko nebo tlačítek +/−. Zpět a znovu pomocí <code>Ctrl+Z</code> / <code>Ctrl+Y</code>." }
        ]
      },
      scheme: {
        title: "Mapa sítě: nakreslete schéma linek",
        lead: "Editor map z dat serveru sestaví přehledné schéma linek metra či tramvají, které pak můžete ručně vyladit a sdílet.",
        steps: [
          { t: "Otevřete <b>Schéma sítě</b> v postranní nabídce. Tlačítkem ＋ vedle seznamu přidáte schémata s vlastním nastavením." },
          { t: "Stiskněte <b>Typy linek</b> a zaškrtněte, co kreslit. Pak stiskněte <b>Sestavit z MTR</b> — stanice a linky se rozloží podle skutečných souřadnic." },
          { t: "Pokud mapa už existuje, aplikace před přestavbou ukáže, co se přidá, odebere či přejmenuje. Vaše ruční úpravy zůstanou." },
          { t: "Výsledek vylaďte nástroji vlevo (tlačítka ukazují klávesové zkratky): <code>V</code> výběr, <code>L</code> linka, <code>S</code> stanice, <code>T</code> přestup, <code>R</code>/<code>O</code>/<code>D</code> tvary, <code>A</code> text, <code>I</code> ikona. Přetahujte stanice a uzly; dvojklik na čáru přidá bod; tažení po prázdném místě vybírá rámečkem." },
          { t: "Vyberte stanici a pomocí ↑ a ↓ v pravém panelu seřaďte linky na každé straně. Čísla na konečných lze přetahovat. Kliknutím na legendu upravíte její řádky a barvy." },
          { t: "Zapněte <b>Živá data</b>, abyste přímo na mapě viděli červené prstence u stanic s konflikty a pulzování u zpožděných linek." },
          { t: "Sdílení: tlačítko <b>Sdílet</b> nabídne uložení jediného <b>souboru HTML</b> (otevře se komukoli, i offline) nebo otevření mapy <b>v prohlížeči</b>, kde se sama obnovuje. <b>Exportovat PNG/SVG</b> dá obrázek a <b>Do jízdního řádu</b> vloží mapu do tisknutelného řádu.", n: "Zpět je <code>Ctrl+Z</code>, i pro celé „Sestavit z MTR“. Tlačítko ⤢ přizpůsobí mapu obrazovce." }
        ]
      },
      settings: {
        title: "Nastavení: jazyk, čas, vzhled, aktualizace",
        lead: "Nastavení se ukládá automaticky a přežije restart.",
        steps: [
          { t: "<b>Jazyk</b>: „Auto“ sleduje jazyk systému; k dispozici jsou RU, EN, DE, FR, PL, PT a CS. <b>Časové pásmo</b>: všechny časy se přepočítají hned, zatímco server je sám ukládá v UTC." },
          { t: "<b>MTR servery</b> je seznam adres (viz „Rychlý start“). Přepnutí serveru načte data znovu." },
          { t: "<b>Značky tras</b>: pro každý typ (vlak, tramvaj, autobus…) vyberte tvar značky a co je uvnitř — číslo, ikonu nebo nic. Značky se objeví v seznamech, kartách i na tabuli." },
          { t: "<b>Postranní nabídka</b> otevírá staniční tabuli, diagram, editory a nastavení. Tlačítko nahoře nabídku sbalí." },
          { t: "<b>Aktualizace</b>: aplikace sama hledá nové verze; „Přijímat beta verze“ dává novinky dříve, ale s možnými chybami. Tlačítko „Zkontrolovat aktualizace“ spustí kontrolu ručně." },
          { t: "<b>Diagnostika</b> → „Soubor pro hlášení chyb“ uloží textový soubor s verzí, stavem serveru a posledními chybami. Neobsahuje hesla ani osobní údaje — klidně ho přiložte k hlášení chyby." }
        ]
      },
      trouble: {
        title: "Když něco nefunguje",
        lead: "Běžné situace a co s nimi dělat.",
        steps: [
          { t: "<b>„Žádné spojení s MTR“.</b> Zkontrolujte, že server běží, v Nastavení je vybrána správná adresa a na serveru je zapnutá webová mapa (mapa se musí na té adrese otevřít v prohlížeči). Aplikace mezitím ukazuje poslední uložená data." },
          { t: "<b>Seznam stanic je prázdný.</b> Počkejte několik sekund po spuštění nebo přepnutí serveru — data se ještě načítají." },
          { t: "<b>Časy vypadají špatně.</b> Zkontrolujte časové pásmo v Nastavení: výchozí je systémové. Diagramy jedou od vaší místní půlnoci do půlnoci." },
          { t: "<b>Zpoždění nejsou vidět.</b> Přicházejí s živými daty. Pokud server dlouho neodpovídal, aplikace ukazuje starý snímek a „živou“ odchylku skrývá." },
          { t: "<b>Úpravy zmizely.</b> Úpravy a oblíbené se ukládají pro každý server; ověřte, že je vybrán tentýž server, kde jste je provedli." },
          { t: "<b>Nic nepomohlo.</b> Uložte „Soubor pro hlášení chyb“ (Nastavení → Diagnostika) a pošlete ho tlačítkem „Podpora“." }
        ]
      },
      keys: {
        title: "Tahák: myš a klávesové zkratky",
        lead: "Nejužitečnější kombinace na tabuli a diagramu.",
        steps: [
          { t: "Zapamatujte si:", n: "Editor má vlastní klávesy: <code>Ctrl+G</code> seskupit, <code>Ctrl+D</code> duplikovat, <code>Del</code> smazat; na mapě sítě písmena nástrojů <code>V L S T R O D A I</code>." }
        ]
      }
    },
    fig: {
      "MTR Servers": "MTR servery",
      "MTR online": "MTR online",
      "Settings: server list": "Nastavení: seznam serverů",
      "+ New draft route": "+ Nová zkušební linka",
      "Station search with suggestions": "Hledání stanice s návrhy",
      "now": "teď",
      "conflict": "konflikt",
      "late": "zpoždění",
      "early": "předčasně",
      "platform moved": "jiné nástupiště",
      "edited by hand": "upraveno ručně",
      "Board of station Alpha": "Tabule stanice Alfa",
      "Red ring": "Červený prstenec",
      "conflict: too close to another train": "konflikt: příliš blízko jiného vlaku",
      "Amber": "Jantarový",
      "the train is late": "vlak má zpoždění",
      "Mint": "Mátový",
      "arrives ahead of schedule": "přijíždí před časem",
      "Blue": "Modrý",
      "platform changed by hand": "nástupiště změněno ručně",
      "Yellow dashes": "Žluté čárky",
      "you moved the time": "posunuli jste čas",
      "What the rings mean": "Co znamenají prstence",
      "min": "min",
      "↳ the reverse-direction trip (turnaround chain) moves along": "↳ posune se i spoj opačným směrem (řetěz obratu)",
      "all trips": "všechny spoje",
      "platform": "nástupiště",
      "undo": "zpět",
      "Ctrl+click": "Ctrl+klik",
      "chain": "řetěz",
      "Dragging a train block": "Tažení bloku vlaku",
      "Conflict found — suggestion:": "Nalezen konflikt — návrh:",
      "Shift L3 by 4 min": "Posunout L3 o 4 min",
      "Apply": "Použít",
      "Highlight turnaround chain": "Zvýraznit řetěz obratu",
      "↩ Reset route edits": "↩ Zrušit úpravy linky",
      "Open route card": "Otevřít kartu linky",
      "Context menu of a block": "Kontextové menu bloku",
      "Min. interval for a conflict": "Min. interval pro konflikt",
      "3 min": "3 min",
      "Platforms": "Nástupiště",
      "Routes": "Linky",
      "Sidebar filters": "Filtry v postranním panelu",
      "Overtake: L3 catches up with R1": "Předjetí: L3 dohání R1",
      "Tip: move R1 3 min earlier": "Tip: posuňte R1 o 3 min dříve",
      "Train graph Alpha — Delta": "Vlakový diagram Alfa — Delta",
      "Reverse": "Opačný směr",
      "Graph": "Diagram",
      "Draft from this": "Zkušební podle této",
      "Reset edits": "Zrušit úpravy",
      "“!” conflict · dashes — manual edit · (+2) — live delay, min": "„!“ konflikt · čárky — ruční úprava · (+2) — živé zpoždění, min",
      "Route card": "Karta linky",
      "Name": "Název",
      "Number": "Číslo",
      "Color": "Barva",
      "Type": "Typ",
      "Departure": "Odjezd",
      "Interval": "Interval",
      "Stops": "Zastávky",
      "Add a station…": "Přidat stanici…",
      "Save": "Uložit",
      "Cancel": "Zrušit",
      "Draft route form": "Formulář zkušební linky",
      "Whole network": "Celá síť",
      "Favorites": "Oblíbené",
      "Conflicts by station": "Konflikty podle stanic",
      "Delayed now": "Právě zpožděné",
      "Largest average delay": "Největší prům. zpoždění",
      "Fix by shifting": "Opravit posunem",
      "The “Problem areas” tab": "Záložka „Problémová místa“",
      "Quick-access bar: click to open, × to remove": "Lišta rychlého přístupu: klik otevře, × odebere",
      "Notifications": "Upozornění",
      "New platform conflicts": "Nové konflikty nástupišť",
      "New delays": "Nová zpoždění",
      "Delay threshold": "Práh zpoždění",
      "Favorites only": "Jen oblíbené",
      "Notification settings": "Nastavení upozornění",
      "Insert · Object · Text": "Vložit · Objekt · Text",
      "Departures": "Odjezdy",
      "Insert station schedule": "Vložit jízdní řád stanice",
      "Editor: printable station timetable": "Editor: tisknutelný jízdní řád stanice",
      "Build from MTR": "Sestavit z MTR",
      "Export PNG": "Exportovat PNG",
      "Share": "Sdílet",
      "Properties": "Vlastnosti",
      "Network map (made-up)": "Mapa sítě (vymyšlená)",
      "Share the map": "Sdílení mapy",
      "HTML file": "Soubor HTML",
      "One file: opens anywhere, even offline.": "Jeden soubor: otevře se kdekoli, i offline.",
      "Save HTML file": "Uložit soubor HTML",
      "In a browser": "V prohlížeči",
      "While the app runs, the tab refreshes itself.": "Dokud aplikace běží, karta se sama obnovuje.",
      "Open in browser": "Otevřít v prohlížeči",
      "The Share dialog": "Dialog Sdílet",
      "Route markers": "Značky tras",
      "Shape and content are set separately for each route type": "Tvar a obsah se nastavují zvlášť pro každý typ linky",
      "Route marker shapes": "Tvary značek tras",
      "Language": "Jazyk",
      "Time zone": "Časové pásmo",
      "Interface": "Rozhraní",
      "☐ new look": "☐ nový vzhled",
      "Updates": "Aktualizace",
      "☐ beta builds": "☐ beta verze",
      "Diagnostics": "Diagnostika",
      "bug-report file": "soubor pro hlášení chyb",
      "The Settings tab": "Záložka Nastavení",
      "zoom the board and graph": "zvětšení tabule a diagramu",
      "shift all trips of a route": "posun všech spojů linky",
      "other platform": "jiné nástupiště",
      "highlight turnaround chain": "zvýraznit řetěz obratu",
      "clear highlight / selection": "zrušit zvýraznění / výběr",
      "undo / redo": "zpět / znovu",
      "en": "cs",
      "Hotkeys": "Klávesové zkratky"
    }
  });
})();
