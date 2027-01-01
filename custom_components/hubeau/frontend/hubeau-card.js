/*
 * Hub'Eau cards: the river, the tap water, the groundwater and the drought around a place, in one cross-section.
 * Served by the hubeau integration (https://github.com/juju35/ha-hubeau).
 */
const HUBEAU_CARD_VERSION = '1.1.0';

// UI strings, one entry per language (the states are the integration's own words).
const STRINGS = {
  "en": { c_title: "Water", c_ok: "All normal", c_rising: "Rising", c_over: "Over your alert", c_nodata: "No data", c_none: "Add a place with the Hub'Eau integration first", c_watch: "to watch: {n}", c_river: "River", c_ground: "Groundwater", c_deep: "{v} deep", c_48h: "River · last 48 h", c_flow: "Flow", c_trend: "Trend", c_your_alert: "Your alert", c_analysis: "Tap water analysis", c_12m: "Groundwater, last 12 months", c_usual: "Usual range", c_restrictions: "Water restrictions", c_norestriction: "No restriction for this place", c_until: "until {d}", c_order: "Read the order", c_sample: "Sample of {d}", p_chlorine: "Free chlorine", p_hardness: "Hardness", p_pesticides: "Pesticides, total", p_turbidity: "Turbidity", p_conductivity: "Conductivity", c_expand: "Show the full card", c_collapse: "Show the mini card", ed_device: "Place", ed_title: "Title", ed_animations: "Animations", ed_illustration_theme: "Illustration", ed_auto: "Follow the theme", ed_day: "Day", ed_night: "Night", flood_vigilance: "Flood vigilance", green: "Green", yellow: "Yellow", orange: "Orange", red: "Red", tap_water: "Tap water", compliant: "Compliant", attention: "To watch", non_compliant: "Not compliant", nitrates: "Nitrates", very_low: "Very low", low: "Low", normal: "Normal", high: "High", very_high: "Very high", drought: "Drought", none: "None", vigilance: "Vigilance", alert: "Alert", reinforced_alert: "Reinforced alert", crisis: "Crisis" },
  "fr": { c_title: "Eau", c_ok: "Tout va bien", c_rising: "En hausse", c_over: "Seuil dépassé", c_nodata: "Pas de données", c_none: "Ajoutez d'abord un lieu avec l'intégration Hub'Eau", c_watch: "à surveiller : {n}", c_river: "Rivière", c_ground: "Nappe", c_deep: "à {v}", c_48h: "Rivière · dernières 48 h", c_flow: "Débit", c_trend: "Tendance", c_your_alert: "Votre seuil", c_analysis: "Analyse de l'eau du robinet", c_12m: "Nappe, 12 derniers mois", c_usual: "Plage habituelle", c_restrictions: "Restrictions d'eau", c_norestriction: "Aucune restriction pour ce lieu", c_until: "jusqu'au {d}", c_order: "Lire l'arrêté", c_sample: "Prélèvement du {d}", p_chlorine: "Chlore libre", p_hardness: "Dureté", p_pesticides: "Pesticides, total", p_turbidity: "Turbidité", p_conductivity: "Conductivité", c_expand: "Afficher la carte complète", c_collapse: "Afficher la mini-carte", ed_device: "Lieu", ed_title: "Titre", ed_animations: "Animations", ed_illustration_theme: "Illustration", ed_auto: "Suivre le thème", ed_day: "Jour", ed_night: "Nuit", flood_vigilance: "Vigilance crues", green: "Vert", yellow: "Jaune", orange: "Orange", red: "Rouge", tap_water: "Eau du robinet", compliant: "Conforme", attention: "À surveiller", non_compliant: "Non conforme", nitrates: "Nitrates", very_low: "Très basse", low: "Basse", normal: "Normale", high: "Haute", very_high: "Très haute", drought: "Sécheresse", none: "Aucune", vigilance: "Vigilance", alert: "Alerte", reinforced_alert: "Alerte renforcée", crisis: "Crise" },
  "de": { c_title: "Wasser", c_ok: "Alles normal", c_rising: "Steigend", c_over: "Über Ihrer Schwelle", c_nodata: "Keine Daten", c_none: "Fügen Sie zuerst einen Ort mit der Integration Hub'Eau hinzu", c_watch: "zu beobachten: {n}", c_river: "Fluss", c_ground: "Grundwasser", c_deep: "{v} tief", c_48h: "Fluss · letzte 48 Std.", c_flow: "Abfluss", c_trend: "Tendenz", c_your_alert: "Ihre Schwelle", c_analysis: "Leitungswasseranalyse", c_12m: "Grundwasser, letzte 12 Monate", c_usual: "Üblicher Bereich", c_restrictions: "Wasserbeschränkungen", c_norestriction: "Keine Beschränkung für diesen Ort", c_until: "bis {d}", c_order: "Erlass lesen", c_sample: "Probe vom {d}", p_chlorine: "Freies Chlor", p_hardness: "Härte", p_pesticides: "Pestizide gesamt", p_turbidity: "Trübung", p_conductivity: "Leitfähigkeit", c_expand: "Vollständige Karte anzeigen", c_collapse: "Minikarte anzeigen", ed_device: "Ort", ed_title: "Titel", ed_animations: "Animationen", ed_illustration_theme: "Illustration", ed_auto: "Dem Design folgen", ed_day: "Tag", ed_night: "Nacht", flood_vigilance: "Hochwasserwarnung", green: "Grün", yellow: "Gelb", orange: "Orange", red: "Rot", tap_water: "Leitungswasser", compliant: "Einwandfrei", attention: "Zu beobachten", non_compliant: "Nicht einwandfrei", nitrates: "Nitrat", very_low: "Sehr niedrig", low: "Niedrig", normal: "Normal", high: "Hoch", very_high: "Sehr hoch", drought: "Dürre", none: "Keine", vigilance: "Wachsamkeit", alert: "Alarm", reinforced_alert: "Erhöhter Alarm", crisis: "Krise" },
  "es": { c_title: "Agua", c_ok: "Todo normal", c_rising: "Subiendo", c_over: "Sobre su alerta", c_nodata: "Sin datos", c_none: "Añada primero un lugar con la integración Hub'Eau", c_watch: "a vigilar: {n}", c_river: "Río", c_ground: "Acuífero", c_deep: "a {v}", c_48h: "Río · últimas 48 h", c_flow: "Caudal", c_trend: "Tendencia", c_your_alert: "Su alerta", c_analysis: "Análisis del agua del grifo", c_12m: "Acuífero, últimos 12 meses", c_usual: "Rango habitual", c_restrictions: "Restricciones de agua", c_norestriction: "Sin restricciones en este lugar", c_until: "hasta el {d}", c_order: "Leer la orden", c_sample: "Muestra del {d}", p_chlorine: "Cloro libre", p_hardness: "Dureza", p_pesticides: "Pesticidas, total", p_turbidity: "Turbidez", p_conductivity: "Conductividad", c_expand: "Mostrar la tarjeta completa", c_collapse: "Mostrar la minitarjeta", ed_device: "Lugar", ed_title: "Título", ed_animations: "Animaciones", ed_illustration_theme: "Ilustración", ed_auto: "Seguir el tema", ed_day: "Día", ed_night: "Noche", flood_vigilance: "Vigilancia de crecidas", green: "Verde", yellow: "Amarillo", orange: "Naranja", red: "Rojo", tap_water: "Agua del grifo", compliant: "Conforme", attention: "A vigilar", non_compliant: "No conforme", nitrates: "Nitratos", very_low: "Muy bajo", low: "Bajo", normal: "Normal", high: "Alto", very_high: "Muy alto", drought: "Sequía", none: "Ninguna", vigilance: "Vigilancia", alert: "Alerta", reinforced_alert: "Alerta reforzada", crisis: "Crisis" },
  "it": { c_title: "Acqua", c_ok: "Tutto normale", c_rising: "In salita", c_over: "Oltre la soglia", c_nodata: "Nessun dato", c_none: "Aggiungi prima un luogo con l'integrazione Hub'Eau", c_watch: "da sorvegliare: {n}", c_river: "Fiume", c_ground: "Falda", c_deep: "a {v}", c_48h: "Fiume · ultime 48 h", c_flow: "Portata", c_trend: "Tendenza", c_your_alert: "La tua soglia", c_analysis: "Analisi dell'acqua del rubinetto", c_12m: "Falda, ultimi 12 mesi", c_usual: "Intervallo abituale", c_restrictions: "Restrizioni idriche", c_norestriction: "Nessuna restrizione per questo luogo", c_until: "fino al {d}", c_order: "Leggi l'ordinanza", c_sample: "Campione del {d}", p_chlorine: "Cloro libero", p_hardness: "Durezza", p_pesticides: "Pesticidi, totale", p_turbidity: "Torbidità", p_conductivity: "Conducibilità", c_expand: "Mostra la scheda completa", c_collapse: "Mostra la mini scheda", ed_device: "Luogo", ed_title: "Titolo", ed_animations: "Animazioni", ed_illustration_theme: "Illustrazione", ed_auto: "Segui il tema", ed_day: "Giorno", ed_night: "Notte", flood_vigilance: "Vigilanza piene", green: "Verde", yellow: "Giallo", orange: "Arancione", red: "Rosso", tap_water: "Acqua del rubinetto", compliant: "Conforme", attention: "Da sorvegliare", non_compliant: "Non conforme", nitrates: "Nitrati", very_low: "Molto bassa", low: "Bassa", normal: "Normale", high: "Alta", very_high: "Molto alta", drought: "Siccità", none: "Nessuna", vigilance: "Vigilanza", alert: "Allerta", reinforced_alert: "Allerta rafforzata", crisis: "Crisi" },
  "nl": { c_title: "Water", c_ok: "Alles normaal", c_rising: "Stijgend", c_over: "Boven uw alarm", c_nodata: "Geen gegevens", c_none: "Voeg eerst een plaats toe met de integratie Hub'Eau", c_watch: "in het oog: {n}", c_river: "Rivier", c_ground: "Grondwater", c_deep: "{v} diep", c_48h: "Rivier · laatste 48 uur", c_flow: "Debiet", c_trend: "Trend", c_your_alert: "Uw alarm", c_analysis: "Analyse van het kraanwater", c_12m: "Grondwater, laatste 12 maanden", c_usual: "Gebruikelijk bereik", c_restrictions: "Waterbeperkingen", c_norestriction: "Geen beperking voor deze plaats", c_until: "tot {d}", c_order: "Besluit lezen", c_sample: "Monster van {d}", p_chlorine: "Vrij chloor", p_hardness: "Hardheid", p_pesticides: "Pesticiden, totaal", p_turbidity: "Troebelheid", p_conductivity: "Geleidbaarheid", c_expand: "Volledige kaart tonen", c_collapse: "Minikaart tonen", ed_device: "Plaats", ed_title: "Titel", ed_animations: "Animaties", ed_illustration_theme: "Illustratie", ed_auto: "Thema volgen", ed_day: "Dag", ed_night: "Nacht", flood_vigilance: "Hoogwaterwaarschuwing", green: "Groen", yellow: "Geel", orange: "Oranje", red: "Rood", tap_water: "Kraanwater", compliant: "In orde", attention: "In het oog houden", non_compliant: "Niet in orde", nitrates: "Nitraat", very_low: "Zeer laag", low: "Laag", normal: "Normaal", high: "Hoog", very_high: "Zeer hoog", drought: "Droogte", none: "Geen", vigilance: "Waakzaamheid", alert: "Alarm", reinforced_alert: "Verhoogd alarm", crisis: "Crisis" },
  "pt": { c_title: "Água", c_ok: "Tudo normal", c_rising: "A subir", c_over: "Acima do alerta", c_nodata: "Sem dados", c_none: "Adicione primeiro um local com a integração Hub'Eau", c_watch: "a vigiar: {n}", c_river: "Rio", c_ground: "Aquífero", c_deep: "a {v}", c_48h: "Rio · últimas 48 h", c_flow: "Caudal", c_trend: "Tendência", c_your_alert: "O seu alerta", c_analysis: "Análise da água da torneira", c_12m: "Aquífero, últimos 12 meses", c_usual: "Intervalo habitual", c_restrictions: "Restrições de água", c_norestriction: "Sem restrições neste local", c_until: "até {d}", c_order: "Ler o decreto", c_sample: "Amostra de {d}", p_chlorine: "Cloro livre", p_hardness: "Dureza", p_pesticides: "Pesticidas, total", p_turbidity: "Turvação", p_conductivity: "Condutividade", c_expand: "Mostrar o cartão completo", c_collapse: "Mostrar o minicartão", ed_device: "Local", ed_title: "Título", ed_animations: "Animações", ed_illustration_theme: "Ilustração", ed_auto: "Seguir o tema", ed_day: "Dia", ed_night: "Noite", flood_vigilance: "Vigilância de cheias", green: "Verde", yellow: "Amarelo", orange: "Laranja", red: "Vermelho", tap_water: "Água da torneira", compliant: "Conforme", attention: "A vigiar", non_compliant: "Não conforme", nitrates: "Nitratos", very_low: "Muito baixo", low: "Baixo", normal: "Normal", high: "Alto", very_high: "Muito alto", drought: "Seca", none: "Nenhuma", vigilance: "Vigilância", alert: "Alerta", reinforced_alert: "Alerta reforçado", crisis: "Crise" },
  "pl": { c_title: "Woda", c_ok: "Wszystko w normie", c_rising: "Rośnie", c_over: "Powyżej progu", c_nodata: "Brak danych", c_none: "Najpierw dodaj miejsce w integracji Hub'Eau", c_watch: "do obserwacji: {n}", c_river: "Rzeka", c_ground: "Wody gruntowe", c_deep: "na {v}", c_48h: "Rzeka · ostatnie 48 godz.", c_flow: "Przepływ", c_trend: "Trend", c_your_alert: "Twój próg", c_analysis: "Analiza wody z kranu", c_12m: "Wody gruntowe, ostatnie 12 mies.", c_usual: "Zwykły zakres", c_restrictions: "Ograniczenia wody", c_norestriction: "Brak ograniczeń dla tego miejsca", c_until: "do {d}", c_order: "Przeczytaj zarządzenie", c_sample: "Próbka z {d}", p_chlorine: "Chlor wolny", p_hardness: "Twardość", p_pesticides: "Pestycydy, suma", p_turbidity: "Mętność", p_conductivity: "Przewodność", c_expand: "Pokaż pełną kartę", c_collapse: "Pokaż minikartę", ed_device: "Miejsce", ed_title: "Tytuł", ed_animations: "Animacje", ed_illustration_theme: "Ilustracja", ed_auto: "Zgodnie z motywem", ed_day: "Dzień", ed_night: "Noc", flood_vigilance: "Ostrzeżenie powodziowe", green: "Zielony", yellow: "Żółty", orange: "Pomarańczowy", red: "Czerwony", tap_water: "Woda z kranu", compliant: "Zgodna", attention: "Do obserwacji", non_compliant: "Niezgodna", nitrates: "Azotany", very_low: "Bardzo nisko", low: "Nisko", normal: "W normie", high: "Wysoko", very_high: "Bardzo wysoko", drought: "Susza", none: "Brak", vigilance: "Czujność", alert: "Alarm", reinforced_alert: "Alarm wzmocniony", crisis: "Kryzys" },
  "sr": { c_title: "Вода", c_ok: "Све нормално", c_rising: "Расте", c_over: "Изнад прага", c_nodata: "Нема података", c_none: "Прво додајте место у интеграцији Hub'Eau", c_watch: "за праћење: {n}", c_river: "Река", c_ground: "Подземне воде", c_deep: "на {v}", c_48h: "Река · последњих 48 ч", c_flow: "Проток", c_trend: "Тренд", c_your_alert: "Ваш праг", c_analysis: "Анализа воде из чесме", c_12m: "Подземне воде, последњих 12 месеци", c_usual: "Уобичајени опсег", c_restrictions: "Ограничења воде", c_norestriction: "Нема ограничења за ово место", c_until: "до {d}", c_order: "Прочитај одлуку", c_sample: "Узорак од {d}", p_chlorine: "Слободни хлор", p_hardness: "Тврдоћа", p_pesticides: "Пестициди, укупно", p_turbidity: "Замућеност", p_conductivity: "Проводљивост", c_expand: "Прикажи целу картицу", c_collapse: "Прикажи малу картицу", ed_device: "Место", ed_title: "Наслов", ed_animations: "Анимације", ed_illustration_theme: "Илустрација", ed_auto: "Прати тему", ed_day: "Дан", ed_night: "Ноћ", flood_vigilance: "Упозорење на поплаве", green: "Зелено", yellow: "Жуто", orange: "Наранџасто", red: "Црвено", tap_water: "Вода из чесме", compliant: "Исправна", attention: "Пратити", non_compliant: "Неисправна", nitrates: "Нитрати", very_low: "Врло ниско", low: "Ниско", normal: "Нормално", high: "Високо", very_high: "Врло високо", drought: "Суша", none: "Нема", vigilance: "Опрез", alert: "Узбуна", reinforced_alert: "Појачана узбуна", crisis: "Криза" },
  "ro": { c_title: "Apă", c_ok: "Totul normal", c_rising: "În creștere", c_over: "Peste alertă", c_nodata: "Fără date", c_none: "Adăugați mai întâi un loc cu integrarea Hub'Eau", c_watch: "de urmărit: {n}", c_river: "Râu", c_ground: "Apă subterană", c_deep: "la {v}", c_48h: "Râu · ultimele 48 h", c_flow: "Debit", c_trend: "Tendință", c_your_alert: "Alerta dvs.", c_analysis: "Analiza apei de la robinet", c_12m: "Apă subterană, ultimele 12 luni", c_usual: "Interval obișnuit", c_restrictions: "Restricții de apă", c_norestriction: "Nicio restricție pentru acest loc", c_until: "până la {d}", c_order: "Citiți ordinul", c_sample: "Probă din {d}", p_chlorine: "Clor liber", p_hardness: "Duritate", p_pesticides: "Pesticide, total", p_turbidity: "Turbiditate", p_conductivity: "Conductivitate", c_expand: "Afișează cardul complet", c_collapse: "Afișează mini-cardul", ed_device: "Loc", ed_title: "Titlu", ed_animations: "Animații", ed_illustration_theme: "Ilustrație", ed_auto: "Urmează tema", ed_day: "Zi", ed_night: "Noapte", flood_vigilance: "Vigilență la inundații", green: "Verde", yellow: "Galben", orange: "Portocaliu", red: "Roșu", tap_water: "Apa de la robinet", compliant: "Conformă", attention: "De urmărit", non_compliant: "Neconformă", nitrates: "Nitrați", very_low: "Foarte scăzut", low: "Scăzut", normal: "Normal", high: "Ridicat", very_high: "Foarte ridicat", drought: "Secetă", none: "Niciuna", vigilance: "Vigilență", alert: "Alertă", reinforced_alert: "Alertă întărită", crisis: "Criză" },
  "da": { c_title: "Vand", c_ok: "Alt normalt", c_rising: "Stigende", c_over: "Over din alarm", c_nodata: "Ingen data", c_none: "Tilføj først et sted med integrationen Hub'Eau", c_watch: "hold øje: {n}", c_river: "Flod", c_ground: "Grundvand", c_deep: "{v} dyb", c_48h: "Flod · seneste 48 t.", c_flow: "Vandføring", c_trend: "Tendens", c_your_alert: "Din alarm", c_analysis: "Analyse af vandet", c_12m: "Grundvand, seneste 12 mdr.", c_usual: "Sædvanligt område", c_restrictions: "Vandrestriktioner", c_norestriction: "Ingen restriktion for dette sted", c_until: "til {d}", c_order: "Læs bekendtgørelsen", c_sample: "Prøve fra {d}", p_chlorine: "Frit klor", p_hardness: "Hårdhed", p_pesticides: "Pesticider i alt", p_turbidity: "Turbiditet", p_conductivity: "Ledningsevne", c_expand: "Vis hele kortet", c_collapse: "Vis minikortet", ed_device: "Sted", ed_title: "Titel", ed_animations: "Animationer", ed_illustration_theme: "Illustration", ed_auto: "Følg temaet", ed_day: "Dag", ed_night: "Nat", flood_vigilance: "Oversvømmelsesvarsel", green: "Grøn", yellow: "Gul", orange: "Orange", red: "Rød", tap_water: "Vand fra hanen", compliant: "Godkendt", attention: "Hold øje", non_compliant: "Ikke godkendt", nitrates: "Nitrat", very_low: "Meget lav", low: "Lav", normal: "Normal", high: "Høj", very_high: "Meget høj", drought: "Tørke", none: "Ingen", vigilance: "Årvågenhed", alert: "Alarm", reinforced_alert: "Skærpet alarm", crisis: "Krise" },
  "sv": { c_title: "Vatten", c_ok: "Allt normalt", c_rising: "Stigande", c_over: "Över ditt larm", c_nodata: "Inga data", c_none: "Lägg först till en plats med integrationen Hub'Eau", c_watch: "håll koll: {n}", c_river: "Flod", c_ground: "Grundvatten", c_deep: "{v} djupt", c_48h: "Flod · senaste 48 h", c_flow: "Flöde", c_trend: "Trend", c_your_alert: "Ditt larm", c_analysis: "Analys av kranvattnet", c_12m: "Grundvatten, senaste 12 mån.", c_usual: "Vanligt intervall", c_restrictions: "Vattenrestriktioner", c_norestriction: "Ingen restriktion för platsen", c_until: "till {d}", c_order: "Läs beslutet", c_sample: "Prov från {d}", p_chlorine: "Fritt klor", p_hardness: "Hårdhet", p_pesticides: "Pesticider, totalt", p_turbidity: "Grumlighet", p_conductivity: "Konduktivitet", c_expand: "Visa hela kortet", c_collapse: "Visa minikortet", ed_device: "Plats", ed_title: "Titel", ed_animations: "Animationer", ed_illustration_theme: "Illustration", ed_auto: "Följ temat", ed_day: "Dag", ed_night: "Natt", flood_vigilance: "Översvämningsvarning", green: "Grön", yellow: "Gul", orange: "Orange", red: "Röd", tap_water: "Kranvatten", compliant: "Godkänt", attention: "Håll koll", non_compliant: "Ej godkänt", nitrates: "Nitrat", very_low: "Mycket låg", low: "Låg", normal: "Normal", high: "Hög", very_high: "Mycket hög", drought: "Torka", none: "Ingen", vigilance: "Vaksamhet", alert: "Larm", reinforced_alert: "Skärpt larm", crisis: "Kris" },
  "bg": { c_title: "Вода", c_ok: "Всичко е нормално", c_rising: "Покачва се", c_over: "Над прага", c_nodata: "Няма данни", c_none: "Първо добавете място с интеграцията Hub'Eau", c_watch: "за наблюдение: {n}", c_river: "Река", c_ground: "Подземни води", c_deep: "на {v}", c_48h: "Река · последните 48 ч", c_flow: "Дебит", c_trend: "Тенденция", c_your_alert: "Вашият праг", c_analysis: "Анализ на чешмяната вода", c_12m: "Подземни води, последните 12 месеца", c_usual: "Обичаен диапазон", c_restrictions: "Ограничения на водата", c_norestriction: "Няма ограничения за това място", c_until: "до {d}", c_order: "Прочетете заповедта", c_sample: "Проба от {d}", p_chlorine: "Свободен хлор", p_hardness: "Твърдост", p_pesticides: "Пестициди, общо", p_turbidity: "Мътност", p_conductivity: "Проводимост", c_expand: "Показване на пълната карта", c_collapse: "Показване на мини картата", ed_device: "Място", ed_title: "Заглавие", ed_animations: "Анимации", ed_illustration_theme: "Илюстрация", ed_auto: "Според темата", ed_day: "Ден", ed_night: "Нощ", flood_vigilance: "Предупреждение за наводнения", green: "Зелено", yellow: "Жълто", orange: "Оранжево", red: "Червено", tap_water: "Чешмяна вода", compliant: "Отговаря", attention: "За наблюдение", non_compliant: "Не отговаря", nitrates: "Нитрати", very_low: "Много ниско", low: "Ниско", normal: "Нормално", high: "Високо", very_high: "Много високо", drought: "Суша", none: "Няма", vigilance: "Бдителност", alert: "Тревога", reinforced_alert: "Засилена тревога", crisis: "Криза" },
  "ru": { c_title: "Вода", c_ok: "Всё в норме", c_rising: "Поднимается", c_over: "Выше порога", c_nodata: "Нет данных", c_none: "Сначала добавьте место в интеграции Hub'Eau", c_watch: "под наблюдением: {n}", c_river: "Река", c_ground: "Подземные воды", c_deep: "на {v}", c_48h: "Река · последние 48 ч", c_flow: "Расход", c_trend: "Тенденция", c_your_alert: "Ваш порог", c_analysis: "Анализ водопроводной воды", c_12m: "Подземные воды, последние 12 мес.", c_usual: "Обычный диапазон", c_restrictions: "Ограничения воды", c_norestriction: "Для этого места ограничений нет", c_until: "до {d}", c_order: "Открыть постановление", c_sample: "Проба от {d}", p_chlorine: "Свободный хлор", p_hardness: "Жёсткость", p_pesticides: "Пестициды, всего", p_turbidity: "Мутность", p_conductivity: "Проводимость", c_expand: "Показать полную карточку", c_collapse: "Показать мини-карточку", ed_device: "Место", ed_title: "Заголовок", ed_animations: "Анимация", ed_illustration_theme: "Иллюстрация", ed_auto: "Следовать теме", ed_day: "День", ed_night: "Ночь", flood_vigilance: "Предупреждение о паводках", green: "Зелёный", yellow: "Жёлтый", orange: "Оранжевый", red: "Красный", tap_water: "Водопроводная вода", compliant: "В норме", attention: "Под наблюдением", non_compliant: "Не в норме", nitrates: "Нитраты", very_low: "Очень низко", low: "Низко", normal: "В норме", high: "Высоко", very_high: "Очень высоко", drought: "Засуха", none: "Нет", vigilance: "Бдительность", alert: "Тревога", reinforced_alert: "Повышенная тревога", crisis: "Кризис" },
  "uk": { c_title: "Вода", c_ok: "Усе в нормі", c_rising: "Піднімається", c_over: "Вище порогу", c_nodata: "Немає даних", c_none: "Спершу додайте місце в інтеграції Hub'Eau", c_watch: "під наглядом: {n}", c_river: "Річка", c_ground: "Підземні води", c_deep: "на {v}", c_48h: "Річка · останні 48 год", c_flow: "Витрата", c_trend: "Тенденція", c_your_alert: "Ваш поріг", c_analysis: "Аналіз води з крана", c_12m: "Підземні води, останні 12 міс.", c_usual: "Звичайний діапазон", c_restrictions: "Обмеження води", c_norestriction: "Для цього місця обмежень немає", c_until: "до {d}", c_order: "Відкрити постанову", c_sample: "Проба від {d}", p_chlorine: "Вільний хлор", p_hardness: "Жорсткість", p_pesticides: "Пестициди, усього", p_turbidity: "Каламутність", p_conductivity: "Провідність", c_expand: "Показати повну картку", c_collapse: "Показати мінікартку", ed_device: "Місце", ed_title: "Заголовок", ed_animations: "Анімація", ed_illustration_theme: "Ілюстрація", ed_auto: "Слідувати темі", ed_day: "День", ed_night: "Ніч", flood_vigilance: "Попередження про паводки", green: "Зелений", yellow: "Жовтий", orange: "Помаранчевий", red: "Червоний", tap_water: "Вода з крана", compliant: "У нормі", attention: "Під наглядом", non_compliant: "Не в нормі", nitrates: "Нітрати", very_low: "Дуже низько", low: "Низько", normal: "У нормі", high: "Високо", very_high: "Дуже високо", drought: "Посуха", none: "Немає", vigilance: "Пильність", alert: "Тривога", reinforced_alert: "Посилена тривога", crisis: "Криза" },
  "hu": { c_title: "Víz", c_ok: "Minden rendben", c_rising: "Árad", c_over: "A szint felett", c_nodata: "Nincs adat", c_none: "Előbb adjon hozzá egy helyet a Hub'Eau integrációval", c_watch: "figyelendő: {n}", c_river: "Folyó", c_ground: "Talajvíz", c_deep: "{v} mélyen", c_48h: "Folyó · utolsó 48 óra", c_flow: "Vízhozam", c_trend: "Tendencia", c_your_alert: "Riasztási szint", c_analysis: "Csapvíz elemzése", c_12m: "Talajvíz, utolsó 12 hónap", c_usual: "Szokásos tartomány", c_restrictions: "Vízkorlátozások", c_norestriction: "Ezen a helyen nincs korlátozás", c_until: "eddig: {d}", c_order: "A rendelet megnyitása", c_sample: "Minta: {d}", p_chlorine: "Szabad klór", p_hardness: "Keménység", p_pesticides: "Növényvédő szerek, összes", p_turbidity: "Zavarosság", p_conductivity: "Vezetőképesség", c_expand: "Teljes kártya megjelenítése", c_collapse: "Minikártya megjelenítése", ed_device: "Hely", ed_title: "Cím", ed_animations: "Animációk", ed_illustration_theme: "Illusztráció", ed_auto: "A téma szerint", ed_day: "Nappal", ed_night: "Éjjel", flood_vigilance: "Árvízi figyelmeztetés", green: "Zöld", yellow: "Sárga", orange: "Narancs", red: "Piros", tap_water: "Csapvíz", compliant: "Megfelelő", attention: "Figyelendő", non_compliant: "Nem megfelelő", nitrates: "Nitrátok", very_low: "Nagyon alacsony", low: "Alacsony", normal: "Normális", high: "Magas", very_high: "Nagyon magas", drought: "Aszály", none: "Nincs", vigilance: "Készenlét", alert: "Riasztás", reinforced_alert: "Fokozott riasztás", crisis: "Válság" },
  "sk": { c_title: "Voda", c_ok: "Všetko v norme", c_rising: "Stúpa", c_over: "Nad výstrahou", c_nodata: "Žiadne údaje", c_none: "Najprv pridajte miesto v integrácii Hub'Eau", c_watch: "sledovať: {n}", c_river: "Rieka", c_ground: "Podzemná voda", c_deep: "v {v}", c_48h: "Rieka · posledných 48 h", c_flow: "Prietok", c_trend: "Trend", c_your_alert: "Vaša výstraha", c_analysis: "Rozbor vody z vodovodu", c_12m: "Podzemná voda, posledných 12 mes.", c_usual: "Obvyklé rozpätie", c_restrictions: "Obmedzenia vody", c_norestriction: "Pre toto miesto bez obmedzení", c_until: "do {d}", c_order: "Čítať nariadenie", c_sample: "Vzorka z {d}", p_chlorine: "Voľný chlór", p_hardness: "Tvrdosť", p_pesticides: "Pesticídy, spolu", p_turbidity: "Zákal", p_conductivity: "Vodivosť", c_expand: "Zobraziť celú kartu", c_collapse: "Zobraziť minikartu", ed_device: "Miesto", ed_title: "Názov", ed_animations: "Animácie", ed_illustration_theme: "Ilustrácia", ed_auto: "Podľa témy", ed_day: "Deň", ed_night: "Noc", flood_vigilance: "Povodňová výstraha", green: "Zelená", yellow: "Žltá", orange: "Oranžová", red: "Červená", tap_water: "Voda z vodovodu", compliant: "Vyhovuje", attention: "Sledovať", non_compliant: "Nevyhovuje", nitrates: "Dusičnany", very_low: "Veľmi nízka", low: "Nízka", normal: "Normálna", high: "Vysoká", very_high: "Veľmi vysoká", drought: "Sucho", none: "Žiadne", vigilance: "Pozornosť", alert: "Výstraha", reinforced_alert: "Zvýšená výstraha", crisis: "Kríza" },
  "cs": { c_title: "Voda", c_ok: "Vše v normě", c_rising: "Stoupá", c_over: "Nad výstrahou", c_nodata: "Žádná data", c_none: "Nejprve přidejte místo v integraci Hub'Eau", c_watch: "sledovat: {n}", c_river: "Řeka", c_ground: "Podzemní voda", c_deep: "v {v}", c_48h: "Řeka · posledních 48 h", c_flow: "Průtok", c_trend: "Trend", c_your_alert: "Vaše výstraha", c_analysis: "Rozbor vody z kohoutku", c_12m: "Podzemní voda, posledních 12 měs.", c_usual: "Obvyklé rozmezí", c_restrictions: "Omezení vody", c_norestriction: "Pro toto místo bez omezení", c_until: "do {d}", c_order: "Číst nařízení", c_sample: "Vzorek z {d}", p_chlorine: "Volný chlor", p_hardness: "Tvrdost", p_pesticides: "Pesticidy, celkem", p_turbidity: "Zákal", p_conductivity: "Vodivost", c_expand: "Zobrazit celou kartu", c_collapse: "Zobrazit minikartu", ed_device: "Místo", ed_title: "Název", ed_animations: "Animace", ed_illustration_theme: "Ilustrace", ed_auto: "Podle motivu", ed_day: "Den", ed_night: "Noc", flood_vigilance: "Povodňová výstraha", green: "Zelená", yellow: "Žlutá", orange: "Oranžová", red: "Červená", tap_water: "Voda z kohoutku", compliant: "Vyhovuje", attention: "Sledovat", non_compliant: "Nevyhovuje", nitrates: "Dusičnany", very_low: "Velmi nízká", low: "Nízká", normal: "Normální", high: "Vysoká", very_high: "Velmi vysoká", drought: "Sucho", none: "Žádné", vigilance: "Pozornost", alert: "Výstraha", reinforced_alert: "Zvýšená výstraha", crisis: "Krize" },
  "sl": { c_title: "Voda", c_ok: "Vse normalno", c_rising: "Narašča", c_over: "Nad ravnjo", c_nodata: "Ni podatkov", c_none: "Najprej dodajte kraj z integracijo Hub'Eau", c_watch: "spremljati: {n}", c_river: "Reka", c_ground: "Podzemna voda", c_deep: "na {v}", c_48h: "Reka · zadnjih 48 ur", c_flow: "Pretok", c_trend: "Trend", c_your_alert: "Vaša raven", c_analysis: "Analiza vode iz pipe", c_12m: "Podzemna voda, zadnjih 12 mes.", c_usual: "Običajni razpon", c_restrictions: "Omejitve vode", c_norestriction: "Za ta kraj ni omejitev", c_until: "do {d}", c_order: "Preberi odlok", c_sample: "Vzorec z dne {d}", p_chlorine: "Prosti klor", p_hardness: "Trdota", p_pesticides: "Pesticidi, skupaj", p_turbidity: "Motnost", p_conductivity: "Prevodnost", c_expand: "Prikaži celotno kartico", c_collapse: "Prikaži mini kartico", ed_device: "Kraj", ed_title: "Naslov", ed_animations: "Animacije", ed_illustration_theme: "Ilustracija", ed_auto: "Sledi temi", ed_day: "Dan", ed_night: "Noč", flood_vigilance: "Opozorilo na poplave", green: "Zeleno", yellow: "Rumeno", orange: "Oranžno", red: "Rdeče", tap_water: "Voda iz pipe", compliant: "Ustrezna", attention: "Spremljati", non_compliant: "Neustrezna", nitrates: "Nitrati", very_low: "Zelo nizko", low: "Nizko", normal: "Normalno", high: "Visoko", very_high: "Zelo visoko", drought: "Suša", none: "Ni je", vigilance: "Pozornost", alert: "Opozorilo", reinforced_alert: "Povečano opozorilo", crisis: "Kriza" },
  "lv": { c_title: "Ūdens", c_ok: "Viss normāli", c_rising: "Ceļas", c_over: "Virs līmeņa", c_nodata: "Nav datu", c_none: "Vispirms pievienojiet vietu ar integrāciju Hub'Eau", c_watch: "jāuzrauga: {n}", c_river: "Upe", c_ground: "Gruntsūdens", c_deep: "{v} dziļi", c_48h: "Upe · pēdējās 48 h", c_flow: "Caurplūdums", c_trend: "Tendence", c_your_alert: "Jūsu līmenis", c_analysis: "Krāna ūdens analīze", c_12m: "Gruntsūdens, pēdējie 12 mēn.", c_usual: "Ierastais diapazons", c_restrictions: "Ūdens ierobežojumi", c_norestriction: "Šai vietai nav ierobežojumu", c_until: "līdz {d}", c_order: "Lasīt rīkojumu", c_sample: "Paraugs: {d}", p_chlorine: "Brīvais hlors", p_hardness: "Cietība", p_pesticides: "Pesticīdi, kopā", p_turbidity: "Duļķainība", p_conductivity: "Vadītspēja", c_expand: "Rādīt pilno karti", c_collapse: "Rādīt mini karti", ed_device: "Vieta", ed_title: "Virsraksts", ed_animations: "Animācijas", ed_illustration_theme: "Ilustrācija", ed_auto: "Pēc motīva", ed_day: "Diena", ed_night: "Nakts", flood_vigilance: "Plūdu brīdinājums", green: "Zaļš", yellow: "Dzeltens", orange: "Oranžs", red: "Sarkans", tap_water: "Krāna ūdens", compliant: "Atbilst", attention: "Jāuzrauga", non_compliant: "Neatbilst", nitrates: "Nitrāti", very_low: "Ļoti zems", low: "Zems", normal: "Normāls", high: "Augsts", very_high: "Ļoti augsts", drought: "Sausums", none: "Nav", vigilance: "Modrība", alert: "Trauksme", reinforced_alert: "Pastiprināta trauksme", crisis: "Krīze" },
  "el": { c_title: "Νερό", c_ok: "Όλα κανονικά", c_rising: "Ανεβαίνει", c_over: "Πάνω από το όριο", c_nodata: "Χωρίς δεδομένα", c_none: "Προσθέστε πρώτα ένα μέρος με την ενσωμάτωση Hub'Eau", c_watch: "προς παρακολούθηση: {n}", c_river: "Ποταμός", c_ground: "Υπόγεια ύδατα", c_deep: "στα {v}", c_48h: "Ποταμός · τελευταίες 48 ώρες", c_flow: "Παροχή", c_trend: "Τάση", c_your_alert: "Το όριό σας", c_analysis: "Ανάλυση νερού βρύσης", c_12m: "Υπόγεια ύδατα, τελευταίοι 12 μήνες", c_usual: "Συνήθες εύρος", c_restrictions: "Περιορισμοί νερού", c_norestriction: "Κανένας περιορισμός για αυτό το μέρος", c_until: "έως {d}", c_order: "Διαβάστε την απόφαση", c_sample: "Δείγμα της {d}", p_chlorine: "Ελεύθερο χλώριο", p_hardness: "Σκληρότητα", p_pesticides: "Φυτοφάρμακα, σύνολο", p_turbidity: "Θολότητα", p_conductivity: "Αγωγιμότητα", c_expand: "Εμφάνιση πλήρους κάρτας", c_collapse: "Εμφάνιση μίνι κάρτας", ed_device: "Μέρος", ed_title: "Τίτλος", ed_animations: "Κινούμενα σχέδια", ed_illustration_theme: "Εικονογράφηση", ed_auto: "Σύμφωνα με το θέμα", ed_day: "Ημέρα", ed_night: "Νύχτα", flood_vigilance: "Επιφυλακή πλημμύρας", green: "Πράσινο", yellow: "Κίτρινο", orange: "Πορτοκαλί", red: "Κόκκινο", tap_water: "Νερό βρύσης", compliant: "Κατάλληλο", attention: "Προς παρακολούθηση", non_compliant: "Ακατάλληλο", nitrates: "Νιτρικά", very_low: "Πολύ χαμηλά", low: "Χαμηλά", normal: "Κανονικά", high: "Υψηλά", very_high: "Πολύ υψηλά", drought: "Ξηρασία", none: "Καμία", vigilance: "Επαγρύπνηση", alert: "Συναγερμός", reinforced_alert: "Ενισχυμένος συναγερμός", crisis: "Κρίση" },
  "sr-Latn": { c_title: "Voda", c_ok: "Sve normalno", c_rising: "Raste", c_over: "Iznad praga", c_nodata: "Nema podataka", c_none: "Prvo dodajte mesto u integraciji Hub'Eau", c_watch: "za praćenje: {n}", c_river: "Reka", c_ground: "Podzemne vode", c_deep: "na {v}", c_48h: "Reka · poslednjih 48 č", c_flow: "Protok", c_trend: "Trend", c_your_alert: "Vaš prag", c_analysis: "Analiza vode iz česme", c_12m: "Podzemne vode, poslednjih 12 meseci", c_usual: "Uobičajeni opseg", c_restrictions: "Ograničenja vode", c_norestriction: "Nema ograničenja za ovo mesto", c_until: "do {d}", c_order: "Pročitaj odluku", c_sample: "Uzorak od {d}", p_chlorine: "Slobodni hlor", p_hardness: "Tvrdoća", p_pesticides: "Pesticidi, ukupno", p_turbidity: "Zamućenost", p_conductivity: "Provodljivost", c_expand: "Prikaži celu karticu", c_collapse: "Prikaži malu karticu", ed_device: "Mesto", ed_title: "Naslov", ed_animations: "Animacije", ed_illustration_theme: "Ilustracija", ed_auto: "Prati temu", ed_day: "Dan", ed_night: "Noć", flood_vigilance: "Upozorenje na poplave", green: "Zeleno", yellow: "Žuto", orange: "Narandžasto", red: "Crveno", tap_water: "Voda iz česme", compliant: "Ispravna", attention: "Pratiti", non_compliant: "Neispravna", nitrates: "Nitrati", very_low: "Vrlo nisko", low: "Nisko", normal: "Normalno", high: "Visoko", very_high: "Vrlo visoko", drought: "Suša", none: "Nema", vigilance: "Oprez", alert: "Uzbuna", reinforced_alert: "Pojačana uzbuna", crisis: "Kriza" },
  "pt-BR": { c_title: "Água", c_ok: "Tudo normal", c_rising: "A subir", c_over: "Acima do alerta", c_nodata: "Sem dados", c_none: "Adicione primeiro um local com a integração Hub'Eau", c_watch: "a vigiar: {n}", c_river: "Rio", c_ground: "Aquífero", c_deep: "a {v}", c_48h: "Rio · últimas 48 h", c_flow: "Caudal", c_trend: "Tendência", c_your_alert: "O seu alerta", c_analysis: "Análise da água da torneira", c_12m: "Aquífero, últimos 12 meses", c_usual: "Intervalo habitual", c_restrictions: "Restrições de água", c_norestriction: "Sem restrições neste local", c_until: "até {d}", c_order: "Ler o decreto", c_sample: "Amostra de {d}", p_chlorine: "Cloro livre", p_hardness: "Dureza", p_pesticides: "Pesticidas, total", p_turbidity: "Turvação", p_conductivity: "Condutividade", c_expand: "Mostrar o cartão completo", c_collapse: "Mostrar o minicartão", ed_device: "Local", ed_title: "Título", ed_animations: "Animações", ed_illustration_theme: "Ilustração", ed_auto: "Seguir o tema", ed_day: "Dia", ed_night: "Noite", flood_vigilance: "Vigilância de cheias", green: "Verde", yellow: "Amarelo", orange: "Laranja", red: "Vermelho", tap_water: "Água da torneira", compliant: "Conforme", attention: "A vigiar", non_compliant: "Não conforme", nitrates: "Nitratos", very_low: "Muito baixo", low: "Baixo", normal: "Normal", high: "Alto", very_high: "Muito alto", drought: "Seca", none: "Nenhuma", vigilance: "Vigilância", alert: "Alerta", reinforced_alert: "Alerta reforçado", crisis: "Crise" },
};
const DOMAIN = 'hubeau';
const LANGUAGES = Object.keys(STRINGS);

function cardLanguage(hass) {
  const language = hass?.locale?.language || hass?.language || 'en';
  const base = language.split('-')[0];
  return STRINGS[language] ? language : LANGUAGES.includes(base) ? base : 'en';
}

function tr(hass, key, vars = {}) {
  const text = STRINGS[cardLanguage(hass)][key] ?? STRINGS.en[key] ?? key;
  return text.replace(/\{(\w+)\}/g, (_, name) => vars[name] ?? '');
}

function esc(value) {
  return String(value ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
}

const icon = (name) => `<ha-icon icon="mdi:${name}"></ha-icon>`;

// ── Numbers and dates ────────────────────────────────────────────────────────
function fmt(hass, value, digits = 0) {
  return new Intl.NumberFormat(cardLanguage(hass), { minimumFractionDigits: digits, maximumFractionDigits: digits }).format(value);
}

const signed = (hass, value, digits = 0) => `${value > 0 ? '+' : value < 0 ? '−' : ''}${fmt(hass, Math.abs(value), digits)}`;

function zone(hass) {
  return hass?.locale?.time_zone === 'local' ? undefined : hass?.config?.time_zone;
}

function day(hass, value, options = { day: 'numeric', month: 'long' }) {
  // A bare day has no time zone to convert.
  const bare = /^\d{4}-\d{2}-\d{2}$/.test(value);
  const date = new Date(bare ? `${value}T12:00:00Z` : value);
  return Number.isNaN(date.getTime()) ? String(value) : new Intl.DateTimeFormat(cardLanguage(hass), { ...options, timeZone: bare ? 'UTC' : zone(hass) }).format(date);
}

// ── What the integration knows of a place ────────────────────────────────────
/** The places followed: device ids, in the order of their names. */
function places(hass) {
  const ids = new Set(Object.values(hass?.entities || {}).filter((e) => e.platform === DOMAIN && e.device_id).map((e) => e.device_id));
  const name = (id) => hass.devices?.[id]?.name_by_user || hass.devices?.[id]?.name || '';
  return [...ids].sort((a, b) => name(a).localeCompare(name(b)));
}

const known = (state) => Boolean(state) && !['unknown', 'unavailable'].includes(state.state);
const numeric = (state) => (known(state) && Number.isFinite(Number(state.state)) ? Number(state.state) : null);

// Rising: this much per hour, and over the day (cm).
const RISING_HOUR = 1;
const RISING_DAY = 10;
const FLOOD = { yellow: 'watch', orange: 'alert', red: 'alert' };
const DROUGHT = { vigilance: 'watch', alert: 'watch', reinforced_alert: 'alert', crisis: 'alert' };
const TAP = { attention: 'watch', non_compliant: 'alert' };

/** Everything the card shows of a place; `null` without any place. */
function waterModel(hass, config) {
  const device = config.device || places(hass)[0];
  const own = {};
  for (const e of Object.values(hass?.entities || {})) if (e.platform === DOMAIN && e.device_id === device && e.translation_key) own[e.translation_key] = e.entity_id;
  if (!device || !Object.keys(own).length) return null;
  const state = (key) => hass.states?.[own[key]];
  const level = state('river_level');
  const a = level?.attributes || {};
  const river = own.river_level && {
    id: own.river_level,
    level: numeric(level),
    flow: numeric(state('river_flow')),
    trend: numeric(state('river_trend')),
    change: a.change_24h ?? null,
    alert: a.alert_level || null,
    station: a.station || '',
    floods: a.past_floods || [],
    history: (a.history || []).map(([at, v]) => [Date.parse(at), v]),
    flood: known(state('flood_vigilance')) ? state('flood_vigilance').state : null,
  };
  const tap = own.tap_water && { id: own.tap_water, state: known(state('tap_water')) ? state('tap_water').state : null, ...(state('tap_water')?.attributes || {}) };
  const g = state('groundwater_depth');
  const ground = own.groundwater_depth && {
    id: own.groundwater_depth,
    depth: numeric(g),
    change: g?.attributes?.change_30d ?? null,
    months: g?.attributes?.months || [],
    station: g?.attributes?.station || '',
    state: known(state('groundwater_level')) ? state('groundwater_level').state : null,
  };
  const d = state('drought');
  const drought = own.drought && { id: own.drought, state: known(d) ? d.state : null, usages: d?.attributes?.usages || [], until: d?.attributes?.until, url: d?.attributes?.order_url };
  // What needs a look, the worst first: [level, text, source].
  const notes = [];
  const flood = known(state('flood_vigilance')) ? state('flood_vigilance').state : null;
  const rising = river && river.trend >= RISING_HOUR && river.change >= RISING_DAY;
  const over = river?.alert && river.level != null && river.level >= river.alert;
  if (FLOOD[flood]) notes.push([FLOOD[flood], `${tr(hass, 'flood_vigilance')} · ${tr(hass, flood)}`, 'river']);
  if (over) notes.push(['alert', tr(hass, 'c_over'), 'river']);
  if (rising) notes.push(['watch', tr(hass, 'c_rising'), 'river']);
  if (TAP[tap?.state]) notes.push([TAP[tap.state], `${tr(hass, 'tap_water')} · ${tr(hass, tap.state)}`, 'tap']);
  if (DROUGHT[drought?.state]) notes.push([DROUGHT[drought.state], `${tr(hass, 'drought')} · ${tr(hass, drought.state)}`, 'drought']);
  notes.sort((x, y) => (x[0] === 'alert' ? 0 : 1) - (y[0] === 'alert' ? 0 : 1));
  const any = river?.level != null || tap?.state || ground?.depth != null || drought?.state || flood;
  const of = (source) => notes.find((note) => note[2] === source)?.[0] || 'ok';
  return {
    name: hass.devices?.[device]?.name_by_user || hass.devices?.[device]?.name || '',
    ids: Object.values(own),
    river,
    tap,
    ground,
    drought,
    flood,
    stretch: state('flood_vigilance')?.attributes?.section || '',
    notes,
    of,
    level: !any ? 'none' : notes[0]?.[0] || 'ok',
    status: !any ? tr(hass, 'c_nodata') : notes[0]?.[1] || tr(hass, 'c_ok'),
    watch: new Set(notes.map((note) => note[2])).size,
  };
}

/** How high the river stands between its low water and the level that worries: 0 to 1. */
function riverShare(river) {
  if (river?.level == null) return 0.4;
  const seen = river.history.map((p) => p[1]);
  const low = Math.min(river.level, ...seen) - 0.3;
  const high = Math.max(river.alert || Math.min(...river.floods.map((f) => f.level), Infinity) || 0, 0);
  const top = Number.isFinite(high) && high > low ? high : Math.max(river.level, ...seen) + 0.6;
  return Math.min(1, Math.max(0, (river.level - low) / (top - low)));
}

/** How high the groundwater stands between the usual low and high of the year: 0 to 1. */
function groundShare(ground) {
  if (ground?.depth == null) return 0.5;
  const all = ground.months.flatMap((m) => [m.low, m.high, m.depth]).filter((v) => v != null);
  const [high, low] = [Math.min(...all, ground.depth), Math.max(...all, ground.depth)];
  return low - high < 0.05 ? 0.5 : (low - ground.depth) / (low - high);
}

// ── Scenes ───────────────────────────────────────────────────────────────────
// The house, its trees and bushes: drawn at 1/12 to 1/20 of their size, on the ground line at y = 690.
const gradient = (id, a, b, x2 = 0, y2 = 1) => `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;

function gardenDefs(n, u) {
  const c = n
    ? { bw: ['#1a3a68', '#24446e'], bv: ['#17335c', '#20406a'], br: ['#ff5a1f', '#ee3d0c'], bt: ['#76ad1a', '#0f6b2c'], bb: ['#4f9a1c', '#0c5e2a'], bd: ['#06b8a0', '#04a48c'], bp: ['#0f4fd0', '#0a3aa6'], bg: ['#ffe04a', '#fcc81c'] }
    : { bw: ['#3f6790', '#48607f'], bv: ['#375a80', '#405874'], br: ['#ff6a2a', '#f6461a'], bt: ['#a8cf3f', '#6fae28'], bb: ['#8cc63a', '#5a9e24'], bd: ['#17d0b4', '#0bb79c'], bp: ['#1f63dc', '#1450bd'], bg: ['#fff0a0', '#ffd94a'] };
  return Object.entries(c).map(([id, [a, b]]) => gradient(id + u, a, b)).join('') + gradient(`bc${u}`, n ? '#8d95a3' : '#8f8f8f', n ? '#c3c9d3' : '#b9b9b9', 1, 0);
}

const at = (x, y, s, cx, sx = s) => `transform="translate(${(x - cx * sx).toFixed(2)} ${(y - 690 * s).toFixed(2)}) scale(${sx} ${s})"`;

function tree(x, y, s, n, u) {
  const trunk = n ? '#33241d' : '#6e4027';
  return `<g ${at(x, y, s, 255)}><ellipse cx="253" cy="280" rx="205" ry="182" fill="url(#bt${u})" stroke="${n ? '#a6d32a' : '#c0e05a'}" stroke-width="6"/><path d="M264 262V690M264 365L196 314M268 395L334 350" stroke="${trunk}" stroke-linecap="round" stroke-width="18"/><path d="M250 420L247 690H282L279 420Z" fill="${trunk}"/></g>`;
}

function bush(x, y, s, n, u, flip = 1) {
  const id = `bk${u}${Math.round(x)}`;
  const leaves = [[180, 615, 72, 74], [400, 620, 68, 72], [490, 640, 38, 54], [85, 658, 58, 56], [520, 660, 52, 38], [320, 650, 38, 60], [270, 662, 62, 56]]
    .map(([a, b, r, q]) => `<ellipse cx="${a}" cy="${b}" rx="${r}" ry="${q}" fill="url(#bb${u})" stroke="${n ? '#8fc92a' : '#a9d65a'}" stroke-width="5"/>`)
    .join('');
  return `<g ${at(x, y, s, 300, s * flip)}><clipPath id="${id}"><rect x="0" y="500" width="600" height="190"/></clipPath><g clip-path="url(#${id})">${leaves}</g></g>`;
}

function house(x, y, s, n, u) {
  const frame = n ? '#7a4a10' : '#a5680f';
  const pane = (a, w) => `<rect x="${a}" y="412" width="${w}" height="138" rx="4" fill="${frame}"/><rect x="${a + 12}" y="423" width="${w / 2 - 20}" height="118" fill="url(#bg${u})"/><rect x="${a + w / 2 + 8}" y="423" width="${w / 2 - 20}" height="118" fill="url(#bg${u})"/><path d="M${a + 12} 482H${a + w - 12}" stroke="${frame}" stroke-width="5"/>`;
  const solar = (p) => `${[0, 64].map((a) => `<path d="M${p + a} 197H${p + a + 62}L${p + a + 122} 300H${p + a + 60}Z" fill="url(#bp${u})" stroke="#cfe0ff" stroke-width="5"/>`).join('')}<path d="M${p + 30} 249H${p + 157}" stroke="#cfe0ff" stroke-width="4"/>`;
  return `<g ${at(x, y, s, 863)}><path d="M445 350L638 190L820 350V690H445Z" fill="url(#bw${u})"/><path d="M820 345H1285V690H820Z" fill="url(#bv${u})"/><path d="M820 345H1285V372H820Z" fill="#0c1f38" opacity=".25"/><path d="M638 160H1085L1312 345V356H832Z" fill="url(#br${u})"/><path d="M830 342H1312V357H830Z" fill="${n ? '#c92f08' : '#dd3a10'}"/><path d="M414 345L638 163L834 340V357H820L638 197L446 357H414Z" fill="url(#br${u})"/><path d="M416 344L638 164L832 341" stroke="#ff9a4a" stroke-width="6" fill="none"/><path d="M676 82H772V190H730L676 160Z" fill="url(#bc${u})"/><rect x="661" y="45" width="126" height="38" rx="7" fill="${n ? '#c9ced8' : '#a6a6a6'}"/>${solar(756)}${solar(948)}<circle cx="638" cy="286" r="25" fill="#17304f" stroke="#5a7796" stroke-width="4"/>${pane(531, 210)}${pane(1057, 178)}<path d="M880 414H1010V668H880Z" fill="#1b3350"/><rect x="882" y="420" width="112" height="250" fill="url(#bd${u})"/><rect x="917" y="465" width="42" height="44" fill="#ffe680"/><circle cx="894" cy="556" r="8" fill="#e6c25a"/><rect x="855" y="669" width="177" height="21" rx="3" fill="#8593a3"/></g>`;
}

/** The banner: a river under a stone bridge, its gauge staff, the house and its trees; the water follows the level. */
function bannerScene(n, share) {
  const u = n ? 'hn' : 'hd';
  const [hill, hill2] = n ? ['#1c2a33', '#22323a'] : ['#b7d0b4', '#9fc09a'];
  const [stone, joint, edge] = n ? ['#4a4f59', '#3a3f48', '#5a606b'] : ['#cbbfa9', '#a99b82', '#ddd3c0'];
  const [water, deep, foam] = n ? ['#1d3f5c', '#16324a', '#4d7ea3'] : ['#5c9fc4', '#3f86ae', '#cfe8f4'];
  const [grass, grass2] = n ? ['#22352a', '#1a2a21'] : ['#86ad68', '#6b9450'];
  const L = 69 - share * 13;
  const arch = (cx, cy, rx, ry) => {
    let s = `<path d="M${cx - rx} ${cy}A${rx} ${ry} 0 0 1 ${cx + rx} ${cy}" fill="none" stroke="${edge}" stroke-width="2.4"/>`;
    for (let a = 200; a < 341; a += 20) {
      const [c, q] = [Math.cos((a * Math.PI) / 180), Math.sin((a * Math.PI) / 180)];
      s += `<path d="M${(cx + rx * c).toFixed(1)} ${(cy + ry * q).toFixed(1)}L${(cx + (rx + 2.4) * c).toFixed(1)} ${(cy + (ry + 2.4) * q).toFixed(1)}" stroke="${joint}" stroke-width=".5"/>`;
    }
    return s;
  };
  const stars = n ? [[232, 9], [262, 16], [301, 7], [342, 12], [366, 22], [120, 12], [60, 20], [-60, 10]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r=".7" fill="#dfe7f5" opacity=".8"/>`).join('') : '';
  const ripples = [[204, 71, 6], [236, 76, 8], [268, 73, 5], [299, 75, 7], [334, 72, 5], [352, 78, 8], [222, 80, 6], [284, 80, 6], [318, 80, 5]].filter(([, y]) => y > L + 2).map(([x, y, q]) => `<path d="M${x} ${y}q${q} -1.3 ${q * 2} 0"/>`).join('');
  const staff = Array.from({ length: 10 }, (_, k) => `<rect x="${k % 2 ? 277.6 : 280.5}" y="${41.5 + k * 4}" width="3" height="2" fill="${k < 2 ? '#c62f2f' : '#1d2330'}"/>`).join('');
  const joints = ['M290 60h5', 'M289 65h5', 'M331 59h7', 'M331.5 64h5', 'M369 58h9', 'M370 64h9', 'M291 55h8', 'M340 54h9', 'M325 51h7'].map((d) => `<path d="${d}" stroke="${joint}" stroke-width=".5"/>`).join('');
  return `<defs>${gardenDefs(n, u)}${gradient(`rw${u}`, water, deep)}</defs>${stars}
    <path d="M-700 52H0Q60 38 130 47T250 40T380 46V90H-700Z" fill="${hill}"/><path d="M-700 60H0Q80 50 170 56T380 52V90H-700Z" fill="${hill2}"/>
    ${tree(209, 58, 0.05, n, u)}${house(240, 58, 0.054, n, u)}${tree(268, 57, 0.042, n, u)}${bush(216, 58.5, 0.034, n, u)}${bush(264, 58, 0.03, n, u, -1)}
    <path d="M-700 60H380V90H-700Z" fill="${n ? '#3b3a35' : '#c9b894'}"/>
    <path d="M262 50Q322 36 380 47V90H368V70A15 13 0 0 0 338 70V90H330V68A17 15 0 0 0 296 68V90H288V72A11 10 0 0 0 266 71V90H262Z" fill="${stone}"/>${arch(353, 70, 15, 13)}${arch(313, 68, 17, 15)}
    <path d="M262 50Q322 36 380 47" fill="none" stroke="${edge}" stroke-width="3"/><path d="M262 53.4Q322 39.4 380 50.4" fill="none" stroke="${joint}" stroke-width=".8"/>${joints}
    <path d="M-700 ${L + 1}H0Q100 ${L - 1.5} 200 ${L}T330 ${L}T380 ${L - 0.5}V90H-700Z" fill="url(#rw${u})" opacity=".95"/>
    <g class="drift" stroke="${foam}" stroke-width=".8" fill="none" opacity=".75" stroke-linecap="round">${ripples}</g>
    <rect x="277" y="40" width="7" height="44" rx=".8" fill="#fbfbf6" stroke="${n ? '#20242c' : '#77705f'}" stroke-width=".5"/>${staff}<rect x="275" y="${L}" width="11" height="${90 - L}" fill="${water}" opacity=".72"/>
    <path d="M-700 76H-60Q40 66 96 70T188 79L196 90H-700Z" fill="${grass}"/><path d="M-700 80H0Q60 74 188 82L196 90H-700Z" fill="${grass2}"/>
    ${[[176, 79], [183, 81], [168, 78]].map(([x, y]) => `<path d="M${x} ${y}q-1 -5 -2.4 -7M${x} ${y}q0 -6 .5 -9M${x} ${y}q1 -4 3 -6" stroke="${grass2}" stroke-width=".9" fill="none"/>`).join('')}`;
}

/** The cross-section of the ground: the river and the groundwater stand where the readings say. */
function groundScene(n, model) {
  const u = n ? 'sn' : 'sd';
  const c = n
    ? { sky: ['#141c2c', '#26334a'], hill: '#22323a', soil: '#5a4937', soil2: '#463829', grass: '#2f4a34', stone: '#3d3023', aquifer: '#25546f', drop: '#4d86a3', rock: '#30271f', river: ['#2b5f82', '#16324a'], foam: '#7fb0cc', well: '#8d97a6', head: '#5b6573' }
    : { sky: ['#dcebf5', '#f3f8fb'], hill: '#c3d8bd', soil: '#b08d67', soil2: '#94775a', grass: '#6f9a55', stone: '#8d6e4f', aquifer: '#4d8fb0', drop: '#7fb2cb', rock: '#6d5a49', river: ['#5c9fc4', '#2f6d8f'], foam: '#e3f1f8', well: '#e6e9ee', head: '#7b8594' };
  const y = 158 - riverShare(model.river) * 34;
  const w = 276 - groundShare(model.ground) * 44;
  const drops = Array.from({ length: 40 }, (_, i) => [((i * 47) % 350) + 4, 236 + ((i * 19) % 64), 1.6 + (i % 3) * 0.8]).filter((d) => d[1] > w + 5);
  const stones = Array.from({ length: 22 }, (_, i) => [((i * 61) % 350) + 3, (i * 61) % 350 > 150 || i % 2 ? 186 + ((i * 13) % 22) : 192 + ((i * 7) % 16), 2.6 + (i % 3)]);
  const basin = 'M28 118Q44 118 54 150Q64 176 96 176Q130 176 142 150Q154 118 172 118Z';
  const river = model.river
    ? `<clipPath id="cb${u}"><path d="${basin}"/></clipPath><g clip-path="url(#cb${u})"><rect x="20" y="${y.toFixed(1)}" width="160" height="70" fill="url(#cw${u})"/><g class="drift"><path d="M8 ${y.toFixed(1)}${'q9 -3 18 0t18 0'.repeat(5)}" stroke="${c.foam}" stroke-width="1.6" fill="none"/><path d="M76 ${(y + 9).toFixed(1)}q6 -2 12 0M104 ${(y + 14).toFixed(1)}q6 -2 12 0" stroke="${c.drop}" stroke-width="1.2" fill="none"/></g></g>`
    : '';
  const well = model.ground
    ? `<rect x="208" y="112" width="8" height="${(w + 8 - 112).toFixed(1)}" fill="${c.well}" stroke="${c.head}" stroke-width=".8"/><rect x="209.5" y="${(w - 2).toFixed(1)}" width="5" height="10" fill="#1f62c4"/><rect x="203" y="106" width="18" height="8" rx="1.5" fill="${c.head}"/>`
    : '';
  const aquifer = `<path d="M0 ${w.toFixed(1)}Q90 ${(w - 6).toFixed(1)} 180 ${w.toFixed(1)}T356 ${(w - 4).toFixed(1)}V304Q200 312 0 304Z" fill="${c.aquifer}"/>${drops.map(([x, d, r]) => `<circle cx="${x}" cy="${d}" r="${r}" fill="${c.drop}" opacity=".75"/>`).join('')}`;
  return `<defs>${gardenDefs(n, u)}${gradient(`cs${u}`, ...c.sky)}${gradient(`cw${u}`, ...c.river)}</defs><rect width="356" height="330" fill="url(#cs${u})"/>
    <path d="M0 96Q60 80 120 92T240 90T356 86V130H0Z" fill="${c.hill}"/>
    ${tree(234, 119, 0.082, n, u)}${house(284, 119, 0.09, n, u)}${tree(339, 119, 0.088, n, u)}${bush(240, 119.5, 0.05, n, u)}${bush(327, 119.5, 0.05, n, u, -1)}
    <path d="M0 118H28Q44 118 54 150Q64 176 96 176Q130 176 142 150Q154 118 172 118H356V330H0Z" fill="${c.soil}"/>
    <path d="M0 118H28Q44 118 54 150l-5 2Q38 124 26 124H0ZM142 150Q154 118 172 118H356V124H174Q160 124 147 152Z" fill="${c.grass}"/>${river}
    <path d="M0 214Q90 200 180 212T356 206V330H0Z" fill="${c.soil2}"/>${stones.map(([x, d, r]) => `<ellipse cx="${x}" cy="${d}" rx="${r}" ry="1.8" fill="${c.stone}" opacity=".6"/>`).join('')}
    ${aquifer}<path d="M0 304Q200 312 356 304V330H0Z" fill="${c.rock}"/>${well}
    ${model.tap ? '<path d="M281 118V140H318" stroke="#1f62c4" stroke-width="3" fill="none"/>' : ''}`;
}

// ── Header pill ──────────────────────────────────────────────────────────────
// The status pill's place, decided by measurement after each render and each new width (the same rule on every
// card): on the title row, right after the title, only when the whole title and the pill's whole label fit there;
// otherwise on its own line under the subtitle (clamped to one line). When the label is still cut there, or the text
// block leaves the banner or runs over its ground strip, the pill keeps its dot alone, on the title row (its label
// stays in title and aria-label). A card of 200 px or less shows the dot alone anyway (CSS), beside the title.
// A text's whole width (px, fractional), cut or not: its text measured by a range, which neither the ellipsis nor the
// box clips — scrollWidth and clientWidth are whole pixels, so a text cut by less than one went unseen.
const textWidth = (el) => {
  let w = 0;
  try {
    const range = el.ownerDocument.createRange();
    range.selectNodeContents(el);
    w = range.getBoundingClientRect().width;
  } catch {
    // No range (an old engine): the box's measures below.
  }
  return Math.max(w, el.scrollWidth > el.clientWidth ? el.scrollWidth : el.getBoundingClientRect().width);
};
const placePill = (head, row, ground) => {
  if (!head) return;
  head.removeAttribute('data-wrap');
  head.removeAttribute('data-dot');
  const pill = row.querySelector(':scope > .bpill, :scope > .pill');
  const text = pill?.querySelector('.bpt, .pt');
  if (!text?.getBoundingClientRect || text.getBoundingClientRect().width <= 1) return;
  const name = row.querySelector('.title');
  const gap = parseFloat(getComputedStyle(row).columnGap) || 0;
  const title = name ? textWidth(name) + gap : 0;
  if (title + pill.getBoundingClientRect().width <= row.getBoundingClientRect().width + 0.05) return;
  head.setAttribute('data-wrap', '');
  const box = row.parentElement.getBoundingClientRect();
  const frame = head.getBoundingClientRect();
  const out = ground && (box.bottom > ground.getBoundingClientRect().top + 0.5 || box.top < frame.top - 0.5);
  if (textWidth(text) > text.getBoundingClientRect().width + 0.05 || out) {
    head.removeAttribute('data-wrap');
    head.setAttribute('data-dot', '');
  }
};

const animated = (config) => config.animations !== false && !window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;

// ── In-place redraw ──
// Home Assistant sets `hass` on every state change of the house. Rewriting the card's whole content then (innerHTML)
// replaces every node: <ha-icon> comes back empty until its own update, the animations start over, the scroll of an
// inner list goes back to the top, a hover or a focus is lost. rcMorph brings the nodes in place in line with the new
// markup instead: same node, text and attributes updated; an item is matched by its key (data-id, data-entity,
// data-key, data-area, data-scene, data-k), the rest by position and tag. What the card's script adds itself after
// drawing is kept: the nodes marked data-rc-own, left where it put them.
const rcIsOwn = (n) => n?.nodeType === 1 && n.hasAttribute("data-rc-own");
const RC_KEYS = ["data-id", "data-entity", "data-key", "data-area", "data-scene", "data-k"];
const rcKeyOf = (n) => {
  if (n.nodeType !== 1) return null;
  for (const k of RC_KEYS) {
    const v = n.getAttribute(k);
    if (v != null) return `${k}=${v}`;
  }
  return null;
};

// A listener of a drawn node. The card binds its nodes again after each drawing: a node kept in place first loses the
// listeners of the drawing before (rcUnbind), or one tap would run them all.
const rcOn = (el, type, listener, options) => {
  if (!el) return;
  (el.rcBound ??= []).push([type, listener, options]);
  el.addEventListener(type, listener, options);
};
const rcUnbind = (el) => {
  for (const bound of el.rcBound || []) el.removeEventListener(...bound);
  el.rcBound = undefined;
};

// A form control shows the value of the new markup, but a text being typed is left alone.
const rcSyncControl = (a, b) => {
  if (a.nodeName === "SELECT") {
    if (a.value !== b.value) a.value = b.value;
  } else if (a.nodeName === "INPUT" || a.nodeName === "TEXTAREA") {
    if (a.type === "checkbox" || a.type === "radio") a.checked = b.checked;
    else if (a.value !== b.value && (a.type === "range" || a.getRootNode().activeElement !== a)) a.value = b.value;
  }
};

const rcPatchNode = (a, b) => {
  if (a.nodeType !== 1) {
    if (a.nodeValue !== b.nodeValue) a.nodeValue = b.nodeValue;
    return;
  }
  rcUnbind(a);
  for (const { name, value } of b.attributes) if (a.getAttribute(name) !== value) a.setAttribute(name, value);
  for (const { name } of [...a.attributes]) {
    // A <details> unfolded by the user stays so: folding it back would shorten the page, which then jumps up.
    if (!b.hasAttribute(name) && !(name === 'open' && a.localName === 'details')) a.removeAttribute(name);
  }
  // A custom element drawn empty fills itself: what it holds is its own.
  if (b.childNodes.length || !a.localName.includes("-")) rcMorphChildren(a, b);
  rcSyncControl(a, b);
};

// A key only counts when it is unique among the siblings (three buttons of one device share its data-entity): the
// others are matched by position and tag.
const rcUniqueKeys = (nodes) => {
  const seen = new Map();
  const name = (n) => {
    const k = rcKeyOf(n);
    return k == null ? null : `${n.nodeName}|${k}`;
  };
  for (const n of nodes) seen.set(name(n), (seen.get(name(n)) ?? 0) + 1);
  return (n) => (seen.get(name(n)) === 1 ? name(n) : null);
};

const rcMorphChildren = (from, to) => {
  const old = [...from.childNodes].filter((n) => !rcIsOwn(n));
  const fresh = [...to.childNodes];
  const oldKey = rcUniqueKeys(old);
  const newKey = rcUniqueKeys(fresh);
  const keyed = new Map(old.map((n) => [oldKey(n), n]));
  const used = new Set();
  let cursor = 0;
  let prev = null;
  for (const n of fresh) {
    const k = newKey(n);
    let match = k == null ? null : keyed.get(k);
    if (k == null) {
      while (cursor < old.length && (used.has(old[cursor]) || oldKey(old[cursor]) != null)) cursor++;
      if (old[cursor]?.nodeName === n.nodeName) match = old[cursor++];
    }
    if (match) {
      used.add(match);
      rcPatchNode(match, n);
    } else match = n;
    // Where it goes: right after the previous node, the card's own nodes staying where they are.
    let ref = prev ? prev.nextSibling : from.firstChild;
    while (rcIsOwn(ref)) ref = ref.nextSibling;
    if (ref !== match) from.insertBefore(match, ref);
    prev = match;
  }
  for (const n of old) if (!used.has(n) && n.parentNode === from) n.remove();
};

// `el`'s content brought in line with `html`, in place (see above); a plain rewrite where there is no DOM to morph.
const rcMorph = (el, html) => {
  const next = document.createElement("template");
  if (!el.childNodes || !next.content) {
    el.innerHTML = html;
    return;
  }
  next.innerHTML = html;
  rcMorphChildren(el, next.content);
};

// ── Card ─────────────────────────────────────────────────────────────────────
class HubeauCard extends HTMLElement {
  static mini = false;

  static getConfigElement() {
    return document.createElement('hubeau-card-editor');
  }

  static getStubConfig() {
    return {};
  }

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    // The river's detail is open to start with.
    this._open = 'river';
    this._onOutside = (event) => {
      if (event.composedPath().includes(this) || (this._open === 'river' && !this._zoomed)) return;
      this._fold();
    };
  }

  setConfig(config) {
    this._config = { ...config };
    this._sig = null;
    this._render();
  }

  set hass(hass) {
    const before = this._hass;
    this._hass = hass;
    // Home Assistant sends every state of the home: only the ones of the place are looked at.
    const same = before && this._ids && ['entities', 'devices', 'themes', 'locale', 'language', 'config'].every((key) => before[key] === hass[key]);
    if (same && this._ids.every((id) => before.states?.[id] === hass.states?.[id])) return;
    this._render();
  }

  getCardSize() {
    return this._compact ? 2 : 11;
  }

  getGridOptions() {
    return { columns: 12, min_columns: 6, rows: 'auto' };
  }

  connectedCallback() {
    document.addEventListener('click', this._onOutside);
    // The page's font can come after the first drawing: the title is wider with it, the pill is placed again.
    this._onFonts ??= () => this._fitPill();
    document.fonts?.addEventListener?.('loadingdone', this._onFonts);
    if (typeof ResizeObserver !== 'function') return;
    this._resize ??= new ResizeObserver((entries) => {
      const { width } = entries.at(-1).contentRect;
      if (width === this._width) return;
      this._width = width;
      cancelAnimationFrame(this._frame);
      this._frame = requestAnimationFrame(() => this._fitPill());
    });
    this._resize.observe(this);
  }

  disconnectedCallback() {
    document.removeEventListener('click', this._onOutside);
    document.fonts?.removeEventListener?.('loadingdone', this._onFonts);
    this._resize?.disconnect();
    this._width = undefined;
    this._fold();
  }

  get _compact() {
    return this.constructor.mini && !this._zoomed;
  }

  _fold() {
    this._open = 'river';
    this._zoomed = false;
    this._sig = null;
    this._render();
  }

  _night() {
    const theme = this._config.illustration_theme;
    return theme === 'night' || (theme !== 'day' && Boolean(this._hass.themes?.darkMode));
  }

  // After a drawing: Home Assistant's ha-card draws itself a moment after it is created, nothing has a size before.
  _fitDrawn() {
    const drawn = this.shadowRoot.querySelector?.('ha-card')?.updateComplete;
    if (drawn?.then) drawn.then(() => this._fitPill());
    else this._fitPill();
  }

  _fitPill() {
    for (const banner of this.shadowRoot.querySelectorAll?.('.banner') || []) placePill(banner, banner.querySelector('.trow'), banner.querySelector('.ground'));
  }

  // Writes the card in place (see rcMorph): the nodes stay, so the page keeps its scroll position, the card its
  // animations and its focus.
  _fill(html) {
    rcMorph(this.shadowRoot, html);
  }

  _render() {
    if (!this._config || !this._hass) return;
    const hass = this._hass;
    const model = waterModel(hass, this._config);
    this._ids = model?.ids || [];
    const night = this._night();
    const dark = Boolean(hass.themes?.darkMode);
    const sig = JSON.stringify([model, this._config, this._open, this._zoomed, night, dark, cardLanguage(hass)]);
    if (sig === this._sig) return;
    this._sig = sig;
    const active = this.shadowRoot.activeElement?.dataset?.k;
    const body = model ? this._body(model, night) : `<div class="hint">${esc(tr(hass, 'c_none'))}</div>`;
    this._fill(`<style>${STYLES}</style><ha-card class="lvl-${model?.level || 'none'}${dark ? ' dk' : ''}${animated(this._config) ? ' anim' : ''}">${this._banner(model, night)}${this._compact ? '' : `<div class="body">${body}</div>`}</ha-card>`);
    this._bind(active);
    this._fitDrawn();
  }

  _banner(model, night) {
    const hass = this._hass;
    const count = model ? [model.river, model.tap, model.ground, model.drought].filter(Boolean).length : 0;
    const name = this._config.title || (count && model.name) || tr(hass, 'c_title');
    const status = model ? model.status : tr(hass, 'c_nodata');
    let sub = '';
    if (model && this._compact) {
      const chips = [
        model.river?.level != null && `${fmt(hass, model.river.level, 2)} m`,
        model.tap?.state && tr(hass, model.tap.state),
        model.ground?.depth != null && `${fmt(hass, model.ground.depth, 1)} m`,
      ].filter(Boolean);
      const icons = ['waves', 'cup-water', 'arrow-expand-down'];
      const has = [model.river?.level != null, model.tap?.state, model.ground?.depth != null];
      const shown = icons.filter((_, i) => has[i]);
      sub = `<div class="rs">${chips.map((text, i) => `<span class="r">${icon(shown[i])}${esc(text)}</span>`).join('')}</div>`;
    } else if (model) {
      const text = model.watch ? tr(hass, 'c_watch', { n: model.watch }) : model.river?.station || '';
      sub = text ? `<div class="subt">${esc(text)}</div>` : '';
    }
    const zoom = this.constructor.mini ? `<button class="zoom" title="${esc(tr(hass, this._zoomed ? 'c_collapse' : 'c_expand'))}" aria-label="${esc(tr(hass, this._zoomed ? 'c_collapse' : 'c_expand'))}" data-k="zoom">${icon(this._zoomed ? 'arrow-collapse' : 'arrow-expand')}</button>` : '';
    return `<div class="banner${night ? ' night' : ''}"><svg class="scene" viewBox="0 10 380 80" aria-hidden="true">${bannerScene(night, riverShare(model?.river))}</svg>
      <div class="head"><div class="badge">${icon('waves')}</div><div class="tt"><div class="trow"><div class="title">${esc(name)}</div><span class="bpill" title="${esc(status)}" aria-label="${esc(status)}"><span class="bdot"></span><span class="bpt">${esc(status)}</span></span></div>${sub}</div></div>${zoom}<div class="ground"></div></div>`;
  }

  _label(key, cls, name, value, more, level) {
    return `<button class="lb ${cls} t-${level}${this._open === key ? ' on' : ''}" data-open="${key}" data-k="l-${key}" aria-pressed="${this._open === key}"><span class="lk">${esc(name)}</span><span class="lv">${esc(value)}${more ? ` <small>${esc(more)}</small>` : ''}</span></button>`;
  }

  _body(m, night) {
    const hass = this._hass;
    const none = '—';
    const change = (v) => (v == null ? '' : `${signed(hass, v)} cm`);
    const labels = [
      m.river && this._label('river', 'a', tr(hass, 'c_river'), m.river.level == null ? none : `${fmt(hass, m.river.level, 2)} m`, change(m.river.change), m.of('river')),
      m.tap && this._label('tap', 'b', tr(hass, 'tap_water'), m.tap.state ? tr(hass, m.tap.state) : none, '', m.tap.state ? (m.of('tap') === 'ok' ? 'good' : m.of('tap')) : 'ok'),
      m.ground && this._label('ground', 'c', tr(hass, 'c_ground'), m.ground.depth == null ? none : tr(hass, 'c_deep', { v: `${fmt(hass, m.ground.depth, 1)} m` }), change(m.ground.change), 'ok'),
      m.drought && this._label('drought', 'd', tr(hass, 'drought'), m.drought.state ? tr(hass, m.drought.state) : none, '', m.of('drought')),
    ];
    const wires = `${m.river ? '<path d="M86 40V122"/>' : ''}${m.tap ? '<path d="M280 40V66"/>' : ''}`;
    const section = `<div class="cut"><svg viewBox="0 0 356 330" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${groundScene(night, m)}<g class="wires">${wires}</g></svg>${labels.filter(Boolean).join('')}</div>`;
    return `${section}${this._folds(m)}`;
  }

  _section(key, title, value, body) {
    const open = this._open === key;
    return `<div class="sec"><button class="fd" data-open="${key}" data-k="f-${key}" aria-expanded="${open}"><span class="st">${esc(title)}</span><span class="sd">${esc(value)}</span>${icon(open ? 'chevron-down' : 'chevron-right')}</button>${open ? body() : ''}</div>`;
  }

  _folds(m) {
    const hass = this._hass;
    const { river, tap, ground, drought } = m;
    const parts = [
      river && this._section('river', tr(hass, 'c_48h'), river.flood ? tr(hass, river.flood) : '', () => this._river(m)),
      // The vigilance without a gauging station: a section of its own.
      !river && m.flood && this._section('river', tr(hass, 'flood_vigilance'), tr(hass, m.flood), () => `${m.stretch ? `<div class="note">${esc(m.stretch)}</div>` : ''}${this._flood(m)}`),
      tap && this._section('tap', tr(hass, 'c_analysis'), tap.sampled_on ? day(hass, tap.sampled_on, { day: 'numeric', month: 'short' }) : '', () => this._tap(tap)),
      ground && this._section('ground', tr(hass, 'c_12m'), ground.state ? tr(hass, ground.state) : '', () => this._ground(ground)),
      drought && this._section('drought', tr(hass, 'c_restrictions'), drought.state ? tr(hass, drought.state) : '', () => this._drought(drought)),
    ];
    return parts.filter(Boolean).join('');
  }

  _flood(m) {
    return m.flood ? `<div class="fv f-${m.flood}"><i></i>${esc(tr(this._hass, 'flood_vigilance'))} · <b>${esc(tr(this._hass, m.flood))}</b></div>` : '';
  }

  _river(m) {
    const hass = this._hass;
    const river = m.river;
    const cell = (name, value, unit) => (value == null ? '' : `<button class="sx" data-more="${esc(river.id)}"><span class="sk">${esc(name)}</span><span class="sv">${esc(value)} <small>${unit}</small></span></button>`);
    const cells = cell(tr(hass, 'c_flow'), river.flow == null ? null : fmt(hass, river.flow, river.flow < 10 ? 1 : 0), 'm³/s') + cell(tr(hass, 'c_trend'), river.trend == null ? null : signed(hass, river.trend, 1), 'cm/h');
    const flood = this._flood(m);
    const name = river.station ? `<div class="note">${esc(river.station)}</div>` : '';
    if (river.history.length < 2) return `${name}<div class="b2">${cells}</div>${flood}`;
    const values = river.history.map((p) => p[1]);
    const [low, high] = [Math.min(...values), Math.max(...values)];
    // The marks above the river: your alert and the lowest of the floods remembered over it.
    const flooded = river.floods.filter((f) => f.level > high).sort((a, b) => a.level - b.level)[0];
    const marks = [river.alert && [river.alert, tr(hass, 'c_your_alert'), 'warn'], flooded && [flooded.level, flooded.name, 'bad']].filter(Boolean);
    const top = Math.max(high, ...marks.map((x) => x[0])) + 0.08;
    const bottom = Math.max(Math.min(low, high - 0.2) - 0.1, Math.min(0, low));
    const y = (v) => ((top - v) / (top - bottom)) * 100;
    const [from, to] = [river.history[0][0], river.history.at(-1)[0]];
    const line = river.history.map(([t, v], i) => `${i ? 'L' : 'M'}${(((t - from) / (to - from || 1)) * 300).toFixed(1)} ${y(v).toFixed(1)}`).join('');
    const level = river.level ?? values.at(-1);
    const ticks = Array.from({ length: 15 }, (_, k) => `<rect x="${k % 2 ? 19 : 32}" y="${3 + k * 6.5}" width="13" height="3.2" fill="${k < 4 ? '#c62f2f' : '#1d2330'}"/>`).join('');
    const staff = `<svg class="staff" viewBox="0 0 64 100" preserveAspectRatio="none" aria-hidden="true"><rect x="17" y="0" width="30" height="100" fill="#fbfbf6" stroke="#77705f" stroke-width=".6"/>${ticks}<rect x="0" y="${y(level).toFixed(1)}" width="64" height="100" fill="#3f86ae" opacity=".55"/></svg>`;
    const lines = marks.map(([v, text, cls]) => `<div class="mk ${cls}" style="top:${y(v).toFixed(1)}%"><span>${esc(text)} ${fmt(hass, v, 2)} m</span></div>`).join('');
    const clock = (t) => new Intl.DateTimeFormat(cardLanguage(hass), { weekday: 'short', hour: '2-digit', minute: '2-digit', timeZone: zone(hass) }).format(new Date(t));
    const chart = `<div class="plot"><svg viewBox="0 0 300 100" preserveAspectRatio="none" role="img" aria-label="${esc(tr(hass, 'c_48h'))}"><path class="ar" d="${line}L300 100L0 100Z"/><path class="li" d="${line}"/></svg>${lines}</div>`;
    return `${name}<div class="rv">${staff}<div class="rg"><div class="b2">${cells}</div>${chart}</div></div><div class="ax"><span>${esc(clock(from))}</span><span>${esc(clock(to))}</span></div>${flood}`;
  }

  _tap(tap) {
    const hass = this._hass;
    // ">=6,5 et <=9 unité pH", as published.
    const bound = (text) => (text || '').replace(/<=\s*/g, '≤ ').replace(/>=\s*/g, '≥ ').replace(/\s*unité pH/, '').replace(' et ', ' · ');
    const names = { nitrates: 'nitrates', ph: null, e_coli: null };
    const fixed = { ph: 'pH', e_coli: 'E. coli' };
    const rows = Object.entries(tap.parameters || {})
      .map(([key, p]) => {
        const name = fixed[key] || tr(hass, names[key] || `p_${key}`);
        // The laboratory's own text when it is a bound ("<0,1"), else the number in your language.
        const value = /^[<>]/.test(p.text || '') ? p.text : new Intl.NumberFormat(cardLanguage(hass), { maximumFractionDigits: 3 }).format(p.value);
        const unit = !p.unit || /sans objet|unit/i.test(p.unit) ? '' : ` ${p.unit}`;
        return `<div class="row"><span>${esc(name)}</span><span class="lim">${esc(bound(p.limit))}</span><b>${esc(value + unit)}</b></div>`;
      })
      .join('');
    const head = tap.sampled_on ? `<div class="note">${esc(tr(hass, 'c_sample', { d: day(hass, tap.sampled_on, { day: 'numeric', month: 'long', year: 'numeric' }) }))}${tap.network ? ` · ${esc(tap.network)}` : ''}</div>` : '';
    // One formatter for every line: making one costs far more than using it.
    const number = new Intl.NumberFormat(cardLanguage(hass), { maximumSignificantDigits: 8 });
    const dates = new Intl.DateTimeFormat(cardLanguage(hass), { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
    const when = (value) => {
      const date = new Date(`${value}T12:00:00Z`);
      return Number.isNaN(date.getTime()) ? String(value) : dates.format(date);
    };
    const change = (v) => `${v > 0 ? '+' : v < 0 ? '−' : ''}${number.format(Math.abs(v))}`;
    const history = ['nitrates', 'pesticides'].map((key) => {
      const points = tap.history?.[key] || [];
      if (points.length < 2) return '';
      const title = tr(hass, names[key] || `p_${key}`);
      const lines = points.map((point, i) => {
        const previous = points[i + 1];
        const comparable = point.value != null && previous?.value != null && point.unit && previous.unit === point.unit;
        const delta = comparable ? change(point.value - previous.value) : '';
        // The laboratory's own words: a bound ("<0,1") has a unit, a wording ("Traces") has none.
        const reading = point.bound || number.format(point.value);
        const unit = point.unit && (!point.bound || /^[<>≤≥]/.test(point.bound)) ? ` ${point.unit}` : '';
        return `<div class="row"><span>${esc(when(point.date))}</span><span class="lim">${esc(delta)}</span><b>${esc(reading + unit)}</b></div>`;
      }).join('');
      return `<details class="box" data-k="h-${key}"><summary>${esc(title)} · ${points.length}</summary>${lines}</details>`;
    }).join('');
    return `${head}<div class="box">${rows}${tap.conclusion ? `<p>${esc(tap.conclusion)}</p>` : ''}</div>${history}`;
  }

  _ground(ground) {
    const hass = this._hass;
    const months = ground.months;
    const all = months.flatMap((m) => [m.low, m.high, m.depth]).filter((v) => v != null);
    const name = ground.station ? `<div class="note">${esc(ground.station)}</div>` : '';
    if (all.length < 2) return `${name}<div class="hint">${esc(tr(hass, 'c_nodata'))}</div>`;
    const pad = Math.max(0.1, (Math.max(...all) - Math.min(...all)) * 0.08);
    const [high, low] = [Math.min(...all) - pad, Math.max(...all) + pad];
    const x = (i) => ((i + 0.5) / months.length) * 300;
    const y = (v) => ((v - high) / (low - high)) * 100;
    const usual = months.map((m, i) => [i, m]).filter(([, m]) => m.low != null);
    const band = usual.length > 1 ? `<path class="band" d="M${[...usual.map(([i, m]) => `${x(i).toFixed(1)} ${y(m.high).toFixed(1)}`), ...usual.reverse().map(([i, m]) => `${x(i).toFixed(1)} ${y(m.low).toFixed(1)}`)].join('L')}Z"/>` : '';
    const line = months.map((m, i) => [i, m.depth]).filter(([, v]) => v != null).map(([i, v], k) => `${k ? 'L' : 'M'}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join('');
    const scale = `<span style="top:0">${fmt(hass, high + pad, 1)} m</span><span style="bottom:0">${fmt(hass, low - pad, 1)} m</span>`;
    return `${name}<div class="box"><div class="plot gw"><svg viewBox="0 0 300 100" preserveAspectRatio="none" role="img" aria-label="${esc(tr(hass, 'c_12m'))}">${band}<path class="li" d="${line}"/></svg><div class="sc">${scale}</div></div><div class="mos">${months.map((m) => `<span>${esc(day(hass, `${m.month}-15`, { month: 'narrow' }))}</span>`).join('')}</div>${band ? `<div class="lg"><i></i>${esc(tr(hass, 'c_usual'))}</div>` : ''}</div>`;
  }

  _drought(drought) {
    const hass = this._hass;
    if (!drought.state || drought.state === 'none') return `<div class="hint">${esc(tr(hass, drought.state ? 'c_norestriction' : 'c_nodata'))}</div>`;
    const rows = drought.usages.slice(0, 12).map((u) => `<details><summary>${esc(u.name)}</summary><p>${esc(u.description)}</p></details>`).join('');
    const url = /^https:\/\//.test(drought.url || '') ? `<a href="${esc(drought.url)}" target="_blank" rel="noreferrer">${esc(tr(hass, 'c_order'))}</a>` : '';
    const until = drought.until ? esc(tr(hass, 'c_until', { d: day(hass, drought.until) })) : '';
    return `<div class="note">${[until, url].filter(Boolean).join(' · ')}</div><div class="box">${rows}</div>`;
  }

  _bind(active) {
    const root = this.shadowRoot;
    const on = (selector, handler) => {
      for (const el of root.querySelectorAll?.(selector) || []) rcOn(el, 'click', (event) => handler(el, event));
    };
    const redraw = () => {
      this._sig = null;
      this._render();
    };
    on('[data-open]', (el) => {
      this._open = this._open === el.dataset.open ? '' : el.dataset.open;
      redraw();
    });
    on('[data-more]', (el) => this.dispatchEvent(new CustomEvent('hass-more-info', { bubbles: true, composed: true, detail: { entityId: el.dataset.more } })));
    on('.zoom', () => {
      this._zoomed = !this._zoomed;
      redraw();
    });
    if (active) root.querySelector(`[data-k="${active}"]`)?.focus({ preventScroll: true });
  }
}

class HubeauMiniCard extends HubeauCard {
  static mini = true;
}

// ── Editor ───────────────────────────────────────────────────────────────────
class HubeauCardEditor extends HTMLElement {
  setConfig(config) {
    this._config = config;
    this._update();
  }

  set hass(hass) {
    this._hass = hass;
    this._update();
  }

  _update() {
    const hass = this._hass;
    if (!hass || !this._config) return;
    if (!this._form) {
      this._form = document.createElement('ha-form');
      this._form.computeLabel = (field) => tr(this._hass, `ed_${field.name}`);
      this._form.addEventListener('value-changed', (event) => {
        const config = { ...event.detail.value };
        for (const [key, value] of Object.entries(config)) if (value === '' || value == null || (key === 'animations' && value === true) || (key === 'illustration_theme' && value === 'auto')) delete config[key];
        this.dispatchEvent(new CustomEvent('config-changed', { bubbles: true, composed: true, detail: { config } }));
      });
      this.appendChild(this._form);
    }
    const themes = ['auto', 'day', 'night'].map((value) => ({ value, label: tr(hass, `ed_${value}`) }));
    this._form.hass = hass;
    this._form.schema = [
      { name: 'device', selector: { device: { integration: DOMAIN } } },
      { name: 'title', selector: { text: {} } },
      { name: 'illustration_theme', selector: { select: { mode: 'dropdown', options: themes } } },
      { name: 'animations', selector: { boolean: {} } },
    ];
    this._form.data = { animations: true, illustration_theme: 'auto', ...this._config };
  }
}

// ── Styles ───────────────────────────────────────────────────────────────────
const STYLES = `
  :host { display: block; min-width: 0; --bg: var(--secondary-background-color, rgba(127,127,127,.08)); --warn: #a85f00; --bad: #c62f2f; --good: #1f7a44; --blue: #1f62c4; }
  :host::before { content: ""; display: grid; grid-template-columns: minmax(0, 344px); height: 0; }
  ha-card { overflow: hidden; container-type: inline-size; }
  .dk { --warn: #f0b04f; --bad: #f58a8a; --good: #5fd39b; --blue: #7fb0f5; }
  .lvl-ok { --c: #1f8a4c; } .lvl-watch { --c: #b86a00; } .lvl-alert { --c: #d63a3a; } .lvl-none { --c: var(--secondary-text-color, #777); }
  button { font: inherit; color: inherit; }
  .body { padding: 12px; }
  .hint, .note { font-size: 13px; color: var(--secondary-text-color); }
  .hint { border-radius: 10px; padding: 10px 12px; background: var(--bg); }
  .note { font-size: 12px; margin: 0 2px 8px; }
  .note a { color: var(--blue); }
  /* The cross-section and its labels. */
  .cut { position: relative; border-radius: 10px; overflow: hidden; }
  .cut > svg { display: block; width: 100%; aspect-ratio: 356 / 330; max-height: 400px; }
  .wires { stroke: var(--primary-text-color); stroke-width: 1; stroke-dasharray: 3 3; fill: none; }
  .lb { all: unset; box-sizing: border-box; position: absolute; max-width: calc(50% - 14px); min-height: 46px; padding: 5px 12px; border-radius: 10px; cursor: pointer; display: flex; flex-direction: column; justify-content: center;
        background: var(--card-background-color, #fff); color: var(--primary-text-color); }
  .lb.a { left: 10px; top: 10px; } .lb.b { right: 10px; top: 10px; } .lb.c { left: 10px; bottom: 10px; } .lb.d { right: 10px; bottom: 10px; }
  .lb.on { box-shadow: 0 0 0 2px var(--t); }
  .t-ok { --t: var(--blue); } .t-good { --t: var(--good); } .t-watch { --t: var(--warn); } .t-alert { --t: var(--bad); }
  .t-good .lv, .t-watch.d .lv, .t-alert.d .lv, .t-watch.b .lv, .t-alert.b .lv { color: var(--t); }
  .lk { font-size: 12px; color: var(--secondary-text-color); }
  .lv { font-size: 16px; font-weight: 700; line-height: 1.2; }
  .lv small { font-size: 12px; font-weight: 600; color: var(--t); white-space: nowrap; }
  :is(.lb, .fd, .sx, .zoom):focus-visible { outline: 2px solid var(--primary-color); outline-offset: 1px; }
  /* The details, one open at a time. */
  .sec { margin-top: 8px; }
  .fd { all: unset; box-sizing: border-box; width: 100%; min-height: 34px; display: flex; align-items: center; gap: 4px; padding: 0 2px; cursor: pointer; border-radius: 8px; }
  .fd ha-icon { --mdc-icon-size: 18px; color: var(--secondary-text-color); }
  .st { flex: 1; min-width: 0; font-size: 11px; font-weight: 600; letter-spacing: .06em; text-transform: uppercase; color: var(--secondary-text-color); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .sd { flex: none; font-size: 12px; color: var(--secondary-text-color); }
  .box { border-radius: 10px; padding: 10px 12px; background: var(--bg); font-size: 13px; color: var(--primary-text-color); }
  .box + .box { margin-top: 8px; }
  .box p { margin: 8px 0 0; font-size: 12px; line-height: 1.4; color: var(--secondary-text-color); }
  .row { display: flex; align-items: baseline; gap: 10px; min-height: 26px; }
  .row > :first-child { flex: 1; min-width: 0; }
  .lim { font-size: 12px; color: var(--secondary-text-color); }
  summary { cursor: pointer; padding: 5px 0; }
  .rv { display: flex; gap: 12px; }
  .staff { flex: none; width: 52px; height: 150px; border-radius: 4px; background: color-mix(in srgb, #3f86ae 12%, transparent); }
  .rg { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 12px; }
  .b2 { display: grid; grid-template-columns: repeat(auto-fit, minmax(84px, 1fr)); gap: 8px; }
  .sx { all: unset; box-sizing: border-box; cursor: pointer; display: flex; flex-direction: column; min-width: 0; padding: 7px 10px; border-radius: 10px; background: var(--bg); }
  .sk { font-size: 12px; color: var(--secondary-text-color); }
  .sv { font-size: 17px; font-weight: 700; color: var(--primary-text-color); white-space: nowrap; }
  .sv small { font-size: 12px; font-weight: 500; color: var(--secondary-text-color); }
  .plot { position: relative; flex: 1; min-height: 80px; }
  .plot > svg { position: absolute; inset: 0; width: 100%; height: 100%; }
  .li { fill: none; stroke: var(--blue); stroke-width: 2; vector-effect: non-scaling-stroke; stroke-linejoin: round; }
  .ar { fill: var(--blue); opacity: .13; }
  .band { fill: var(--blue); opacity: .18; }
  .mk { position: absolute; left: 0; right: 0; border-top: 1px dashed var(--m); color: var(--m); font-size: 10.5px; line-height: 12px; }
  .mk span { position: absolute; left: 0; bottom: 1px; max-width: 100%; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .mk.warn { --m: var(--warn); } .mk.bad { --m: var(--bad); }
  .ax { display: flex; justify-content: space-between; margin: 4px 0 0 64px; font-size: 11px; color: var(--secondary-text-color); }
  .gw { height: 110px; margin-left: 46px; }
  .sc span { position: absolute; right: calc(100% + 6px); font-size: 11px; color: var(--secondary-text-color); white-space: nowrap; }
  .mos { display: flex; margin: 4px 0 0 46px; font-size: 11px; color: var(--secondary-text-color); }
  .mos span { flex: 1; text-align: center; }
  .lg { display: flex; align-items: center; gap: 6px; margin-top: 6px; font-size: 12px; color: var(--secondary-text-color); }
  .lg i { width: 14px; height: 8px; border-radius: 2px; background: color-mix(in srgb, var(--blue) 25%, transparent); }
  .fv { display: flex; align-items: center; gap: 5px; margin-top: 8px; padding: 8px 12px; border-radius: 10px; background: var(--bg); font-size: 13px; color: var(--primary-text-color); }
  .fv i { width: 10px; height: 10px; border-radius: 50%; margin-right: 3px; background: #2f9e55; }
  .f-yellow i { background: #f2c200; } .f-orange i { background: #f08a00; } .f-red i { background: #d42b2b; }
  /* Illustrated header: 90 px, a 10 px strip of deep water at the bottom. */
  .banner { position: relative; height: 90px; overflow: hidden; background: linear-gradient(#cfe4f2, #eef6fa); --bt: #0d2a45; --bs: #33506b; --ic: color-mix(in srgb, var(--c) 85%, #10283f); --sw: 186px; }
  .banner.night { background: linear-gradient(#141c2c, #26334a); --bt: #fff; --bs: rgba(255,255,255,.8); --ic: color-mix(in srgb, var(--c) 60%, #fff); }
  .scene { position: absolute; right: 0; bottom: 10px; width: 380px; height: 80px; overflow: visible; transform-origin: 100% 100%; }
  .ground { position: absolute; left: 0; right: 0; bottom: 0; height: 10px; background: #2f6d8f; box-shadow: inset 0 1px 0 #5c9fc4; }
  .night .ground { background: #16324a; box-shadow: inset 0 1px 0 #27465c; }
  .head { position: relative; z-index: 1; height: 80px; box-sizing: border-box; display: flex; align-items: center; gap: 10px; padding: 0 var(--sw) 0 14px; }
  .badge { flex: none; width: 40px; height: 40px; border-radius: 50%; display: grid; place-items: center; color: var(--ic); background: rgba(255,255,255,.7); box-shadow: inset 0 0 0 1px rgba(13,42,69,.12); }
  .night .badge { background: rgba(255,255,255,.12); box-shadow: inset 0 0 0 1px rgba(255,255,255,.14); }
  .badge ha-icon { --mdc-icon-size: 24px; }
  .tt { flex: 1 1 0; min-width: 5ch; display: flex; flex-direction: column; }
  .trow { display: flex; align-items: center; gap: 8px; min-width: 0; }
  .title { flex: 0 1 auto; min-width: 0; font-size: 16px; font-weight: 500; color: var(--bt); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .subt { font-size: 13px; color: var(--bs); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .bpill { flex: none; display: inline-flex; align-items: center; gap: 4px; box-sizing: border-box; overflow: hidden; white-space: nowrap; padding: 1px 8px; border-radius: 12px; font-size: 11px; font-weight: 500; line-height: 16px;
           background: color-mix(in srgb, var(--c) 18%, rgba(255,255,255,.78)); color: color-mix(in srgb, var(--c) 45%, #0d2a45); }
  .night .bpill { background: color-mix(in srgb, var(--c) 30%, rgba(8,18,38,.55)); color: color-mix(in srgb, var(--c) 35%, #fff); }
  .bdot { width: 7px; height: 7px; border-radius: 50%; background: var(--c); flex: none; }
  .bpt { min-width: 0; overflow: hidden; text-overflow: ellipsis; }
  [data-wrap] .trow { display: contents; }
  [data-wrap] .bpill { order: 9; align-self: flex-start; max-width: 100%; margin-top: 3px; }
  [data-dot] .bpill { padding: 0; background: none; }
  [data-dot] .bpt { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
  .rs { display: flex; flex-wrap: wrap; gap: 4px; height: 20px; margin: 3px 0 0 -2px; overflow: hidden; }
  .r { flex: none; display: inline-flex; align-items: center; gap: 3px; padding: 0 7px; border-radius: 999px; font-size: 12px; font-weight: 500; line-height: 20px; color: var(--bt); background: rgba(255,255,255,.62); }
  .night .r { background: rgba(10,20,40,.4); }
  .r ha-icon { --mdc-icon-size: 13px; }
  .zoom { all: unset; position: absolute; z-index: 2; top: 5px; right: 5px; width: 24px; height: 24px; border-radius: 50%; display: grid; place-items: center; cursor: pointer; color: #33506b; background: rgba(255,255,255,.55); box-shadow: inset 0 0 0 1px rgba(255,255,255,.7); }
  .night .zoom { color: #fff; background: rgba(255,255,255,.12); box-shadow: inset 0 0 0 1px rgba(255,255,255,.2); }
  .zoom ha-icon { --mdc-icon-size: 16px; }
  .anim .drift { animation: drift 4s ease-in-out infinite; }
  @keyframes drift { 0%, 100% { transform: translateX(-4px) } 50% { transform: translateX(4px) } }
  @media (prefers-reduced-motion: reduce) { .anim .drift { animation: none; } }
  @container (max-width: 420px) { .banner { --sw: 160px; } .scene { transform: scale(.86); } }
  @container (max-width: 340px) { .banner { --sw: 112px; } .scene { transform: scale(.62); } .staff { display: none; } .ax { margin-left: 0; } .lb { padding: 5px 9px; } .lv { font-size: 14px; } }
  @container (max-width: 260px) { .banner { --sw: 70px; } .scene { transform: scale(.4); } .lv small { display: none; } }
  @container (max-width: 200px) { .bpill { padding: 0; background: none; } .bpt { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); } }
`;

// ── Registration ─────────────────────────────────────────────────────────────
// ── Card picker: light previews ──────────────────────────────────────────────
// Home Assistant's card picker builds a live preview of every card registered with `preview: true`, all at once and
// with no lazy loading. A preview here is drawn only once it scrolls into view: the picker calls getStubConfig() right
// before it creates the preview, which marks the next instance of that card; once connected under <hui-card-picker>,
// that instance holds Home Assistant's state (no render, no history, no animation) until it is visible. Anywhere else
// (a dashboard, the card editor) the card behaves as before. Editors and other elements are defined unchanged.
function pickerDefine(tag, Card, options) {
  const isCard = !tag.endsWith('-editor') && (typeof Card.getStubConfig === 'function' || typeof Card.getConfigElement === 'function');
  if (!isCard || typeof IntersectionObserver !== 'function') return customElements.define(tag, Card, options);
  let marks = [];
  const lazy = class extends Card {
    static getStubConfig(...args) {
      marks.push(Date.now());
      return Card.getStubConfig ? Card.getStubConfig(...args) : {};
    }

    constructor() {
      super();
      const now = Date.now();
      marks = marks.filter((t) => now - t < 5000);
      if (marks.length) {
        marks.shift();
        this._plHold = true;
      }
    }

    set hass(hass) {
      if (this._plHold) this._plHass = hass;
      else super.hass = hass;
    }

    get hass() {
      return this._plHold ? this._plHass : super.hass;
    }

    connectedCallback() {
      if (!this._plHold) return super.connectedCallback?.();
      if (this.getRootNode()?.host?.localName !== 'hui-card-picker') return this._plRelease();
      if (this._plIo) return;
      // A custom element is inline until its styles arrive: a block of a card's height keeps the cells apart, so
      // that only the previews actually on screen intersect.
      this.style.display = 'block';
      this.style.minHeight = '120px';
      this._plIo = new IntersectionObserver((entries) => entries.some((e) => e.isIntersecting) && this._plRelease(), {
        rootMargin: '200px',
      });
      this._plIo.observe(this);
    }

    disconnectedCallback() {
      if (this._plHold) return;
      super.disconnectedCallback?.();
    }

    _plRelease() {
      this._plIo?.disconnect();
      this._plIo = null;
      this._plHold = false;
      this.style.display = '';
      this.style.minHeight = '';
      if (this._plHass !== undefined) super.hass = this._plHass;
      this._plHass = undefined;
      if (this.isConnected) super.connectedCallback?.();
    }
  };
  return customElements.define(tag, lazy, options);
}

function register(type, Card, name, description) {
  if (customElements.get(type)) return;
  pickerDefine(type, Card);
  window.customCards = window.customCards || [];
  window.customCards.push({ type, name, description, preview: true, documentationURL: 'https://github.com/juju35/ha-hubeau' });
}
register('hubeau-card', HubeauCard, "Hub'Eau Card", 'The river, the tap water, the groundwater and the drought around your home, in one cross-section');
register('hubeau-mini-card', HubeauMiniCard, "Hub'Eau Mini Card", 'The water around your home on two lines, with a zoom to the full card');
if (!customElements.get('hubeau-card-editor')) customElements.define('hubeau-card-editor', HubeauCardEditor);
console.info(`%c HUBEAU-CARD %c v${HUBEAU_CARD_VERSION} `, 'background:#0b7285;color:#fff;font-weight:700', '');
