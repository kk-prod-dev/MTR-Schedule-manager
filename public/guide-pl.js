(function(){ window.Guide.addLang("pl", {
ui: {
  hint: "Instrukcje krok po kroku dla początkujących: wybierz temat, otwórz go i wykonuj kroki po kolei. Wszystkie obrazki używają zmyślonych danych.",
  search: "Znajdź instrukcję…",
  none: "Nic nie znaleziono. Spróbuj innego słowa.",
  steps: "kroków",
  min: "min",
  level: ["Dla początkujących", "Poziom średni", "Zaawansowany"],
  tip: "Wskazówka",
  warn: "Ważne",
  startHere: "Zacznij tutaj",
  order: "Proponowana kolejność: „Szybki start” → „Jak czytać tablicę” → „Przesuń kurs” → „Konflikty”. Resztę — w miarę potrzeby."
},
g: {
  magic: {
    "title": "MAGIC MTR: mapa, przyjazdy i powiązanie konta",
    "lead": "Jeśli serwer Minecraft używa MAGIC MTR, aplikacja może wyświetlić mapę geograficzną, rozszerzoną tablicę przyjazdów oraz dane o zajezdniach i pociągach.",
    "steps": [
      {
        "t": "Wybierz serwer MTR i sprawdź adres panelu w <b>Ustawienia → MAGIC MTR</b>. Domyślnie panel działa na porcie <code>8088</code> tego samego hosta. Jeśli adres jest inny, poproś o niego administratora."
      },
      {
        "t": "Otwórz <b>Mapę geograficzną</b>. W razie potrzeby wybierz „Otwórz w przeglądarce”. Pod zwykłymi przyjazdami stacji znajdziesz <b>Najbliższe 24 godziny</b>. Karta trasy pokazuje zajezdnie i pociągi, jeśli serwer udostępnia te dane."
      },
      {
        "t": "Dane publiczne są dostępne bez logowania. Aby powiązać konto, wpisz <code>/magic auth</code> w grze na tym samym serwerze i podaj sześciocyfrowy kod w <b>Ustawienia → MAGIC MTR</b>. Tam sprawdzisz uprawnienia do edycji i odłączysz konto."
      }
    ]
  },
  start: {
    title: "Szybki start: połącz się i otwórz pierwszy rozkład",
    lead: "Potrzebujesz serwera Minecrafta z modem Minecraft Transit Railway i włączoną mapą internetową. Aplikacja niczego nie zmienia w grze — tylko czyta dane i pokazuje je w wygodniejszy sposób.",
    steps: [
      { t: "Znajdź adres mapy internetowej swojego serwera MTR. Jeśli serwer działa na Twoim komputerze, adres jest już na liście: <code>http://localhost:8888</code>. W przypadku cudzego serwera zapytaj administratora o adres mapy — wygląda tak: <code>http://adres:port</code>." },
      { t: "Otwórz kartę <b>Ustawienia</b> → blok <b>Serwery MTR</b>. Wpisz adres w pole, naciśnij <b>+</b>, a potem wybierz serwer z listy rozwijanej powyżej.", n: "Adres localhost:8888 jest zawsze na liście i nie można go usunąć. Przycisk <b>−</b> usuwa wybrany adres z listy." },
      { t: "Poczekaj kilka sekund. Gdy w wierszu stanu pojawi się <b>MTR online</b>, stacje i linie są wczytane; potem aplikacja sama odświeża dane.", n: "Jeśli zamiast tego widać „Brak połączenia z MTR”, zajrzyj do instrukcji „Gdy coś nie działa”." },
      { t: "Otwórz kartę <b>Rozkład stacji</b> i zacznij wpisywać nazwę stacji. Kliknij właściwą na liście podpowiedzi." },
      { t: "Gotowe — pod polem pojawia się tablica stacji. Jak ją czytać, opisuje następna instrukcja." }
    ]
  },
  board: {
    title: "Jak czytać tablicę stacji",
    lead: "Tablica pokazuje wszystkie pociągi przyjeżdżające na stację w ciągu doby, posortowane według peronów.",
    steps: [
      { t: "Wybierz stację w polu wyszukiwania. Gwiazdka ☆ obok niej dodaje stację do ulubionych." },
      { t: "<b>Wiersz</b> to peron, <b>oś pozioma</b> to pora dnia od 00:00 do 24:00 (w Twojej strefie czasowej). <b>Blok</b> to jeden pociąg: kolor linii, numer i czas przyjazdu. Znacznik „teraz” pokazuje bieżący moment." },
      { t: "Obwódka wokół bloku mówi o stanie kursu:" },
      { t: "Najedź na blok, aby zobaczyć podpowiedź (linia, czas, odchylenie, konflikty). Kliknięcie bloku otwiera kartę kursu, kliknięcie nazwy linii — kartę linii." },
      { t: "Lewy panel zawiera filtry peronów, linii i typów pociągów. Powiększaj przyciskami <b>+</b>/<b>−</b> lub <code>Ctrl</code> + kółko myszy nad tablicą. „Resetuj filtry” przywraca wszystko." },
      { t: "Blok „Najbliższe przyjazdy” wymienia najbliższe pociągi i sam się odświeża. Zielona kropka przy polu wyszukiwania oznacza włączone odświeżanie na żywo.", n: "„+2” obok czasu to opóźnienie na żywo zgłoszone przez serwer: o ile minut pociąg spóźnia się względem rozkładu." }
    ]
  },
  edit: {
    title: "Przesuń kurs ręcznie (przeciągnij i upuść)",
    lead: "Jeśli pociągi sobie przeszkadzają, możesz przeciągnąć kurs i od razu zobaczyć wynik. Zmiany istnieją tylko w aplikacji — gra nie jest zmieniana. Wzór rozkładu (zob. „Linie i karta linii”) pomaga przenieść wynik do gry.",
    steps: [
      { t: "Naciśnij blok pociągu lewym przyciskiem myszy i przeciągnij go w lewo lub w prawo. Czas się zmienia, a blok robi się żółty i przerywany, co znaczy „zmieniony ręcznie”. Podczas przeciągania widać przesunięcie w minutach." },
      { t: "Zawracanie robi się samo. Pociąg, który dojeżdża do stacji końcowej, jedzie z powrotem — to jeden „łańcuch zawracania”. Gdy przesuwasz kurs, razem z nim przesuwa się cały powiązany łańcuch, inaczej rozkład by się rozjechał. Aby zobaczyć łańcuch, użyj <code>Ctrl</code>+klik na bloku; <code>Esc</code> usuwa podświetlenie." },
      { t: "<code>Shift</code> + przeciąganie przesuwa <b>wszystkie</b> kursy linii naraz (także kierunek przeciwny)." },
      { t: "<code>Alt</code> + przeciąganie w górę lub w dół przenosi pociąg na inny peron." },
      { t: "Zmieniłeś zdanie? <code>Ctrl+Z</code> cofa, <code>Ctrl+Y</code> ponawia. Przycisk „Resetuj ręczne zmiany” w panelu usuwa wszystkie przesunięcia, a „Resetuj zmiany tej linii” w karcie linii czyści tylko tę linię." },
      { t: "Kliknięcie prawym przyciskiem na bloku otwiera menu szybkich działań: przyjęcie propozycji rozwiązania konfliktu, podświetlenie łańcucha, reset zmian linii.", n: "To samo działa na diagramie ruchu — wystarczy przeciągnąć linię pociągu." }
    ]
  },
  conflicts: {
    title: "Konflikty: jak je znaleźć i naprawić",
    lead: "Konflikt to dwa pociągi na tym samym peronie zbyt blisko siebie (lub fizycznie nakładające się). Pary zawracania tej samej linii nie są liczone.",
    steps: [
      { t: "Ustal, jak surowo oceniać: suwak <b>Min. interwał konfliktu</b> w panelu (domyślnie 3 minuty). Im większa wartość, tym więcej konfliktów." },
      { t: "Zlokalizuj problem. Na tablicy to czerwona obwódka wokół bloku (nowy interfejs ma też po prawej listę „Konflikty” z przyciskiem „Rozwiąż wszystkie”), na diagramie — czerwone znaczniki, a dla całej sieci — karta „Miejsca problemowe”." },
      { t: "Kliknij prawym przyciskiem blok w konflikcie → „Znaleziono konflikt — propozycja”: aplikacja podpowiada, o ile minut przesunąć kurs. Naciśnij <b>Zastosuj</b>." },
      { t: "Dużo konfliktów? Na karcie „Miejsca problemowe” naciśnij <b>Napraw przesunięciem</b> na karcie stacji — aplikacja przesuwa późniejsze pociągi po kolei (każdy najwyżej o 20 minut)." },
      { t: "Sprawdź wynik na tablicy. Nie podoba się — naciśnij <code>Ctrl+Z</code>.", n: "Automatyczne przesunięcie przesuwa każdy kurs osobno i nie wyrównuje łańcucha zawracania, więc potem sprawdź kierunek przeciwny." }
    ]
  },
  graph: {
    title: "Diagram ruchu",
    lead: "Diagram pokazuje, jak pociągi jeżdżą między dwiema stacjami. Pozwala zobaczyć, gdzie pociągi się doganiają, a gdzie odstępy są zbyt długie lub nierówne.",
    steps: [
      { t: "Otwórz kartę <b>Diagram ruchu</b>. Wpisz stację A i stację B (na tym samym kierunku, niekoniecznie sąsiednie) i naciśnij <b>Utwórz diagram</b>. Przycisk ⇄ zamienia A i B." },
      { t: "Jak czytać: <b>pionowo</b> — stacje, <b>poziomo</b> — czas. Każda linia to jeden kurs. Im bardziej stroma linia, tym szybszy pociąg; płaski odcinek to postój na stacji." },
      { t: "W panelu: <b>kursy powrotne</b>, <b>linie sąsiednie</b> (jadące tylko część wybranego odcinka), <b>konflikty</b>, <b>typy pociągów</b>, <b>stacje na diagramie</b> i powiększenie. Przyciski na dole lewego panelu filtrów pokazują lub ukrywają poszczególne linie." },
      { t: "Czerwony znacznik to konflikt. Są dwa rodzaje: „stacyjny” (dwa pociągi na jednym peronie zbyt blisko) i „wyprzedzanie” (linie pociągów jadących w tym samym kierunku przecinają się między stacjami). Najedź na znacznik, aby zobaczyć problem i propozycję. Przecinanie się linii pociągów jadących w <i>przeciwnych</i> kierunkach jest zupełnie normalne." },
      { t: "Przeciągnij linię, aby przesunąć kurs (zasady <code>Shift</code> i <code>Ctrl</code> jak na tablicy). Kliknięcie linii otwiera kurs. Cienkie łączniki pokazują zawracanie: gdzie kończy się jeden kurs, a zaczyna powrotny." }
    ]
  },
  route: {
    title: "Linie i karta linii",
    lead: "Karta „Linie” wymienia wszystkie linie serwera. Stąd otwierasz kartę linii: całodzienny rozkład jazdy.",
    steps: [
      { t: "Otwórz kartę <b>Linie</b>. Listę można przeszukiwać po nazwie, filtrować według typu i źródła (prawdziwe / próbne) oraz sortować kliknięciem nagłówka kolumny. Kolumny po prawej to statystyki opóźnień; zbierają się od uruchomienia aplikacji." },
      { t: "Kliknij wiersz, aby otworzyć kartę linii: przystanki (przycisk ⧉ kopiuje współrzędne), schemat składu pociągu i rozkład." },
      { t: "Jak czytać tabelę: <b>kolumna</b> to jeden kurs, <b>wiersz</b> to stacja. Komórka pokazuje czas planowy; odchylenie na żywo jest w nawiasie; <b>!</b> to konflikt; kreski oznaczają zmianę ręczną. Opóźnienie pokazywane jest tylko dla stacji, do których pociąg jeszcze nie dojechał." },
      { t: "Przyciski w nagłówku: ☆ (linia i jej kierunek przeciwny trafiają do ulubionych jako para), „Linia przeciwna”, „Otwórz diagram ruchu”, „Utwórz linię próbną na tej podstawie”, „Resetuj zmiany tej linii”." },
      { t: "Aby przenieść rozkład do gry, skopiuj <b>wzór rozkładu</b> (przycisk ⧉). Format to <code>D+X*I</code>: <b>D</b> to czas pierwszego odjazdu, <b>X</b> — ile jeszcze odjazdów, <b>I</b> — interwał. Czas jest zawsze w UTC, jak oczekuje serwer.", n: "Kurs przesunięty ręcznie jest wypisany jako osobny wiersz z własnym czasem." }
    ]
  },
  drafts: {
    title: "Linia próbna: sprawdź pomysł, zanim go zbudujesz",
    lead: "Linia próbna istnieje tylko w aplikacji. Uczestniczy w tablicy, diagramie i wyszukiwaniu konfliktów, więc z góry widać, jak nowa linia wpłynie na sieć.",
    steps: [
      { t: "Naciśnij <b>+ Nowa linia próbna</b> (przycisk jest na kilku kartach). Otworzy się formularz." },
      { t: "Wpisz nazwę, numer, kolor i typ. Zajezdnia jest opcjonalna." },
      { t: "W bloku <b>Przystanki</b> zacznij wpisywać nazwę stacji i wybierz ją z listy. Dodawaj przystanki po kolei. Czasy postoju i przejazdu są podpowiadane automatycznie i można je edytować." },
      { t: "Ustaw czas odjazdu z pierwszej stacji. Jeśli podasz też <b>interwał</b> (<code>GG:MM:SS</code>, np. <code>02:00:00</code>), kursy zostaną wygenerowane na cały dzień z tym krokiem." },
      { t: "Naciśnij <b>Zapisz</b>. Linia pojawi się na liście z oznaczeniem „próbna”. Pojedyncze kursy można dodawać lub usuwać w karcie linii." },
      { t: "Skrót: w karcie prawdziwej linii naciśnij „Utwórz linię próbną na tej podstawie” — wszystkie przystanki i czasy przejazdu zostaną skopiowane, wystarczy je poprawić.", n: "Linie próbne nie trafiają do gry. Aby zbudować linię naprawdę, użyj wzoru rozkładu z karty." }
    ]
  },
  problems: {
    title: "Miejsca problemowe: podsumowanie całej sieci",
    lead: "Ta karta zbiera to, co wymaga uwagi: stacje z konfliktami i linie, które jeżdżą z opóźnieniem.",
    steps: [
      { t: "Otwórz kartę <b>Miejsca problemowe</b>. Przełącznik u góry ogranicza podsumowanie do całej sieci lub tylko do ulubionych." },
      { t: "Sekcje: <b>konflikty według stacji</b>, <b>konflikty według linii</b>, <b>„Opóźnione teraz”</b> i <b>największe średnie opóźnienie</b>. Linia i jej kierunek przeciwny są pokazane jako jedna karta — to ten sam pociąg w zawracaniu." },
      { t: "Kliknięcie stacji otwiera jej tablicę, kliknięcie linii — jej kartę. Karta stacji ma przycisk <b>Napraw przesunięciem</b> (zob. „Konflikty”)." },
      { t: "Dane zbierają się w trakcie pracy: aplikacja analizuje stacje w tle, więc podsumowanie robi się pełniejsze po kilku minutach od uruchomienia. Przycisk „Skanuj ponownie” w nowym interfejsie uruchamia analizę od nowa." }
    ]
  },
  favorites: {
    title: "Ulubione: szybki dostęp",
    lead: "Stacje i linie, których często potrzebujesz, można przypiąć i otwierać jednym kliknięciem.",
    steps: [
      { t: "Kliknij ☆ po lewej stronie nazwy w sekcji <b>Stacje i linie</b>. <b>Ulubione</b> pojawią się na górze." },
      { t: "Ulubione znajdują się w menu bocznym. Przycisk × usuwa pozycję." },
      { t: "Linia jest dodawana jako <b>para</b> ze swoim kierunkiem przeciwnym; usunięcie jednej usuwa obie." },
      { t: "Ulubione należą do serwera: po zmianie serwera widać tylko jego stacje.", n: "Powiadomienia i „Miejsca problemowe” można ograniczyć tylko do ulubionych." }
    ]
  },
  notifications: {
    title: "Powiadomienia o konfliktach i opóźnieniach",
    lead: "Aplikacja może ostrzegać Cię, gdy jesteś zajęty w innym oknie.",
    steps: [
      { t: "Otwórz <b>Ustawienia</b> → blok <b>Powiadomienia</b>." },
      { t: "Włącz to, czego potrzebujesz: powiadomienia o nowych konfliktach peronowych i nowych opóźnieniach. Dla opóźnień wybierz próg w minutach." },
      { t: "Aby uniknąć szumu, włącz „Tylko ulubione” i ustaw przerwę między powiadomieniami.", n: "Jeśli system blokuje powiadomienia, pod blokiem pojawia się wskazówka — zezwól na nie w ustawieniach systemu." }
    ]
  },
  boards: {
    title: "Edytor: drukowany rozkład stacji",
    lead: "Karta „Edytor” → „Rozkład” to płótno do drukowanego rozkładu, takiego jak wiszą na przystankach: rozkład wstawia się przyciskiem, resztę układasz samodzielnie.",
    steps: [
      { t: "Otwórz <b>Edytor</b> i wybierz tryb <b>Rozkład</b>. Wybierz rozmiar arkusza (A4 pionowo, A4 poziomo lub własny) oraz kolor tła." },
      { t: "Wybierz stację i kliknij <b>Wstaw rozkład stacji</b>. Dla pojedynczej linii wybierz kierunek i wstaw odjazdy ze stacji początkowej." },
      { t: "Dostosuj tabelę: <b>Kolumny</b> (przyjazd, odjazd, linia, kolor linii, kierunek, peron) → „Wstaw kolumny”; <b>Filtry</b>; liczba sekcji; rozmiar czcionki; odstęp między godzinami; język płótna." },
      { t: "Dodawaj ozdoby przyciskami <b>Wstaw</b>: tekst, kwadrat, koło, trójkąt, linia, obraz, schemat stacji. Każdy obiekt można przeciągać, obracać za narożny uchwyt (<code>Shift</code> — kroki co 45°) i zmieniać w panelu „Obiekt”: kolor, wyrównanie, warstwy, grupa (<code>Ctrl+G</code>), kopia (<code>Ctrl+D</code>), styl linii, przezroczystość." },
      { t: "Tekst: wybierz czcionkę z listy z wyszukiwaniem (★ dla ulubionych); przycisk „Czcionki PC” dodaje te zainstalowane w systemie; potem rozmiar, pogrubienie, wyrównanie." },
      { t: "Komórki tabeli można edytować ręcznie — Twoje zmiany są zachowywane i przetrwają przebudowę tabeli. Przycisk „Dopasuj arkusz do tabeli” dopasowuje rozmiar arkusza." },
      { t: "Na koniec: <b>Eksportuj PNG</b> (1×, 2× lub 4×), skopiuj do schowka, zapisz jako wzorzec lub utwórz <b>kod udostępniania</b> — tekst, który możesz wysłać znajomemu, a on wklei go przez „Importuj kod”.", n: "Powiększaj płótno przez <code>Ctrl</code> + kółko lub przyciski +/−. Cofanie i ponawianie: <code>Ctrl+Z</code> / <code>Ctrl+Y</code>." }
    ]
  },
  scheme: {
    title: "Mapa sieci: narysuj schemat linii",
    lead: "Edytor map buduje czytelny schemat linii metra lub tramwajów z danych serwera, a potem pozwala dopracować go ręcznie i udostępnić.",
    steps: [
      { t: "Otwórz <b>Schemat sieci</b> w menu bocznym. Przycisk ＋ obok listy dodaje kolejne schematy z osobnymi ustawieniami." },
      { t: "Naciśnij <b>Typy tras</b> i zaznacz, co rysować. Potem naciśnij <b>Zbuduj z MTR</b> — stacje i linie zostaną rozmieszczone według prawdziwych współrzędnych." },
      { t: "Jeśli mapa już istnieje, przed przebudową aplikacja pokaże, co zostanie dodane, usunięte lub przemianowane. Twoje ręczne zmiany są zachowane." },
      { t: "Dopracuj wynik narzędziami po lewej (przyciski pokazują skróty): <code>V</code> zaznaczanie, <code>L</code> linia, <code>S</code> stacja, <code>T</code> przesiadka, <code>R</code>/<code>O</code>/<code>D</code> kształty, <code>A</code> tekst, <code>I</code> ikona. Przeciągaj stacje i węzły; dwukrotne kliknięcie linii dodaje punkt; przeciąganie po pustym miejscu zaznacza ramką." },
      { t: "Wybierz stację i zmień kolejność linii po każdej stronie strzałkami ↑ i ↓ w prawym panelu. Możesz przeciągać numery na stacjach końcowych. Kliknij legendę, by edytować wiersze i kolory." },
      { t: "Włącz <b>Dane na żywo</b>, aby widzieć na mapie czerwone obwódki na stacjach z konfliktami i pulsowanie spóźnionych linii." },
      { t: "Udostępnianie: przycisk <b>Udostępnij</b> proponuje zapis jednego <b>pliku HTML</b> (otwiera się u każdego, offline) lub otwarcie mapy <b>w przeglądarce</b>, gdzie sama się odświeża. <b>Eksport PNG/SVG</b> daje obraz, a <b>Do rozkładu</b> umieszcza mapę na drukowanym rozkładzie.", n: "Cofanie to <code>Ctrl+Z</code>, także dla całego „Zbuduj z MTR”. Przycisk ⤢ dopasowuje mapę do ekranu." }
    ]
  },
  settings: {
    title: "Ustawienia: język, czas, wygląd, aktualizacje",
    lead: "Ustawienia zapisują się automatycznie i przetrwają restart.",
    steps: [
      { t: "<b>Język</b>: „Auto” podąża za językiem systemu; dostępne są RU, EN, DE, FR, PL, PT i CS. <b>Strefa czasowa</b>: wszystkie czasy są przeliczane od razu, a sam serwer przechowuje je w UTC." },
      { t: "<b>Serwery MTR</b> to lista adresów (zob. „Szybki start”). Zmiana serwera ponownie wczytuje dane." },
      { t: "<b>Znaczniki tras</b>: dla każdego typu (pociąg, tramwaj, autobus…) wybierz kształt odznaki i zawartość — numer, ikonę lub nic. Znaczniki pojawiają się na listach, kartach i tablicy." },
      { t: "<b>Menu boczne</b> otwiera tablicę stacji, diagram, edytory i ustawienia. Przycisk u góry zwija menu." },
      { t: "<b>Aktualizacje</b>: aplikacja sama sprawdza nowe wersje; „Otrzymuj wersje beta” daje nowości wcześniej, ale z możliwymi błędami. Przycisk „Sprawdź aktualizacje” uruchamia sprawdzenie ręcznie." },
      { t: "<b>Diagnostyka</b> → „Plik diagnostyczny do zgłoszenia błędu” zapisuje plik tekstowy z wersją, stanem serwera i ostatnimi błędami. Nie zawiera haseł ani danych osobowych — śmiało dołącz go do zgłoszenia błędu." }
    ]
  },
  trouble: {
    title: "Gdy coś nie działa",
    lead: "Typowe sytuacje i co z nimi zrobić.",
    steps: [
      { t: "<b>„Brak połączenia z MTR”.</b> Sprawdź, czy serwer działa, czy w Ustawieniach wybrano właściwy adres i czy mapa internetowa jest włączona na serwerze (mapa musi otwierać się w przeglądarce pod tym adresem). Tymczasem aplikacja pokazuje ostatnie zapisane dane." },
      { t: "<b>Lista stacji jest pusta.</b> Poczekaj kilka sekund po uruchomieniu lub zmianie serwera — dane są jeszcze wczytywane." },
      { t: "<b>Czasy wyglądają źle.</b> Sprawdź strefę czasową w Ustawieniach: domyślnie używana jest strefa systemu. Diagramy biegną od Twojej lokalnej północy do północy." },
      { t: "<b>Nie widać opóźnień.</b> Pochodzą z danych na żywo. Jeśli serwer długo nie odpowiada, aplikacja pokazuje stary stan i ukrywa odchylenie „na żywo”." },
      { t: "<b>Zmiany zniknęły.</b> Zmiany i ulubione są przechowywane osobno dla każdego serwera; upewnij się, że wybrano ten sam serwer, na którym je wprowadzono." },
      { t: "<b>Nic nie pomogło.</b> Zapisz „Plik diagnostyczny do zgłoszenia błędu” (Ustawienia → Diagnostyka) i wyślij go przyciskiem „Wsparcie”." }
    ]
  },
  keys: {
    title: "Ściągawka: mysz i skróty klawiszowe",
    lead: "Najprzydatniejsze kombinacje na tablicy i diagramie.",
    steps: [
      { t: "Zapamiętaj:", n: "Edytor ma własne klawisze: <code>Ctrl+G</code> grupuj, <code>Ctrl+D</code> duplikuj, <code>Del</code> usuń; na mapie sieci litery narzędzi <code>V L S T R O D A I</code>." }
    ]
  }
},
fig: {
  "MTR Servers": "Serwery MTR",
  "MTR online": "MTR online",
  "Settings: server list": "Ustawienia: lista serwerów",
  "+ New draft route": "+ Nowa linia próbna",
  "Station search with suggestions": "Wyszukiwanie stacji z podpowiedziami",
  "now": "teraz",
  "conflict": "konflikt",
  "late": "opóźniony",
  "early": "przed czasem",
  "platform moved": "zmiana peronu",
  "edited by hand": "zmiana ręczna",
  "Board of station Alpha": "Tablica stacji Alpha",
  "Red ring": "Czerwona obwódka",
  "conflict: too close to another train": "konflikt: za blisko innego pociągu",
  "Amber": "Bursztynowa",
  "the train is late": "pociąg się spóźnia",
  "Mint": "Miętowa",
  "arrives ahead of schedule": "przyjeżdża przed czasem",
  "Blue": "Niebieska",
  "platform changed by hand": "peron zmieniony ręcznie",
  "Yellow dashes": "Żółte kreski",
  "you moved the time": "przesunięto czas ręcznie",
  "What the rings mean": "Co znaczą obwódki",
  "min": "min",
  "↳ the reverse-direction trip (turnaround chain) moves along": "↳ kurs powrotny (łańcuch zawracania) przesuwa się razem",
  "all trips": "wszystkie kursy",
  "platform": "peron",
  "undo": "cofnij",
  "Ctrl+click": "Ctrl+klik",
  "chain": "łańcuch",
  "Dragging a train block": "Przeciąganie bloku pociągu",
  "Conflict found — suggestion:": "Konflikt — propozycja:",
  "Shift L3 by 4 min": "Przesuń L3 o 4 min",
  "Apply": "Zastosuj",
  "Highlight turnaround chain": "Podświetl łańcuch zawracania",
  "↩ Reset route edits": "↩ Resetuj zmiany linii",
  "Open route card": "Otwórz kartę linii",
  "Context menu of a block": "Menu kontekstowe bloku",
  "Min. interval for a conflict": "Min. interwał konfliktu",
  "3 min": "3 min",
  "Platforms": "Perony",
  "Routes": "Linie",
  "Sidebar filters": "Filtry w panelu",
  "Overtake: L3 catches up with R1": "Wyprzedzanie: L3 dogania R1",
  "Tip: move R1 3 min earlier": "Wskazówka: R1 3 min wcześniej",
  "Train graph Alpha — Delta": "Diagram ruchu Alpha — Delta",
  "Reverse": "Przeciwna",
  "Graph": "Diagram",
  "Draft from this": "Próbna z tej",
  "Reset edits": "Resetuj zmiany",
  "“!” conflict · dashes — manual edit · (+2) — live delay, min": "„!” konflikt · kreski — zmiana ręczna · (+2) — opóźnienie, min",
  "Route card": "Karta linii",
  "Name": "Nazwa",
  "Number": "Numer",
  "Color": "Kolor",
  "Type": "Typ",
  "Departure": "Odjazd",
  "Interval": "Interwał",
  "Stops": "Przystanki",
  "Add a station…": "Dodaj stację…",
  "Save": "Zapisz",
  "Cancel": "Anuluj",
  "Draft route form": "Formularz linii próbnej",
  "Whole network": "Cała sieć",
  "Favorites": "Ulubione",
  "Conflicts by station": "Konflikty wg stacji",
  "Delayed now": "Opóźnione teraz",
  "Largest average delay": "Największe opóźnienie",
  "Fix by shifting": "Napraw przesunięciem",
  "The “Problem areas” tab": "Karta „Miejsca problemowe”",
  "Quick-access bar: click to open, × to remove": "Pasek dostępu: klik — otwórz, × — usuń",
  "Notifications": "Powiadomienia",
  "New platform conflicts": "Nowe konflikty peronowe",
  "New delays": "Nowe opóźnienia",
  "Delay threshold": "Próg opóźnienia",
  "Favorites only": "Tylko ulubione",
  "Notification settings": "Ustawienia powiadomień",
  "Insert · Object · Text": "Wstaw · Obiekt · Tekst",
  "Departures": "Odjazdy",
  "Insert station schedule": "Wstaw rozkład stacji",
  "Editor: printable station timetable": "Edytor: drukowany rozkład stacji",
  "Build from MTR": "Zbuduj z MTR",
  "Export PNG": "Eksportuj PNG",
  "Share": "Udostępnij",
  "Properties": "Właściwości",
  "Network map (made-up)": "Mapa sieci (zmyślona)",
  "Share the map": "Udostępnij mapę",
  "HTML file": "Plik HTML",
  "One file: opens anywhere, even offline.": "Jeden plik: otwiera się wszędzie, także offline.",
  "Save HTML file": "Zapisz plik HTML",
  "In a browser": "W przeglądarce",
  "While the app runs, the tab refreshes itself.": "Gdy aplikacja działa, karta sama się odświeża.",
  "Open in browser": "Otwórz w przeglądarce",
  "The Share dialog": "Okno „Udostępnij”",
  "Route markers": "Znaczniki tras",
  "Shape and content are set separately for each route type": "Kształt i zawartość ustawia się osobno dla każdego typu",
  "Route marker shapes": "Kształty znaczników tras",
  "Language": "Język",
  "Time zone": "Strefa czasowa",
  "Interface": "Interfejs",
  "☐ new look": "☐ nowy wygląd",
  "Updates": "Aktualizacje",
  "☐ beta builds": "☐ wersje beta",
  "Diagnostics": "Diagnostyka",
  "bug-report file": "plik do zgłoszenia błędu",
  "The Settings tab": "Karta „Ustawienia”",
  "zoom the board and graph": "powiększ tablicę i diagram",
  "shift all trips of a route": "przesuń wszystkie kursy linii",
  "other platform": "inny peron",
  "highlight turnaround chain": "podświetl łańcuch zawracania",
  "clear highlight / selection": "wyczyść podświetlenie / zaznaczenie",
  "undo / redo": "cofnij / ponów",
  "en": "pl",
  "Hotkeys": "Skróty klawiszowe"
}
}); })();
