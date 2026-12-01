import { hints } from './hints'

function polishPlural(count: number, one: string, few: string, many: string) {

  const lastDigit = count % 10
  const isTeen = count % 100 >= 12 && count % 100 <= 14

  if (count === 1) return one

  return lastDigit >= 2 && lastDigit <= 4 && !isTeen ? few : many

}

const pl = {

  common: {

    loading: 'Ładowanie',
    close: 'Zamknij',
    back: 'Wstecz',

  },

  error: {

    title: 'Coś poszło nie tak.',
    description: 'Spróbuj jeszcze raz. Jeśli to nie pomoże, zamknij aplikację i otwórz ją ponownie.',
    retry: 'Spróbuj ponownie',

  },

  home: {

    notifications: 'Powiadomienia',
    unreadNotifications: 'Powiadomienia, są nowe',
    greeting: (name: string) => `Cześć, ${name}`,
    seeAnswers: 'Zobacz odpowiedzi',
    notificationsEmpty: 'Brak nowych powiadomień.',
    notificationsOff: (hour: number) => `Włącz przypomnienia, aby codziennie o ${hour}:00 dostawać informację o nowym wyzwaniu.`,
    notificationsOn: (hour: number) => `Przypomnienia o wyzwaniu przychodzą codziennie o ${hour}:00.`,
    enableReminders: 'Włącz przypomnienia',

  },

  tabs: {

    home: 'Zadania',
    calendar: 'Kalendarz',
    challenges: 'Wyzwania',
    sessions: 'Sesje',
    notes: 'Notatki',

  },

  calendar: {

    months: ['Styczeń', 'Luty', 'Marzec', 'Kwiecień', 'Maj', 'Czerwiec', 'Lipiec', 'Sierpień', 'Wrzesień', 'Październik', 'Listopad', 'Grudzień'],
    monthsInDate: ['stycznia', 'lutego', 'marca', 'kwietnia', 'maja', 'czerwca', 'lipca', 'sierpnia', 'września', 'października', 'listopada', 'grudnia'],
    weekdays: ['Pn', 'Wt', 'Śr', 'Cz', 'Pt', 'So', 'Nd'],
    previousMonth: 'Poprzedni miesiąc',
    nextMonth: 'Następny miesiąc',
    streak: (count: number) => `Seria: ${count} ${count === 1 ? 'dzień' : 'dni'}`,
    day: { logged: (progress: number) => `zalogowano, cel dnia ${progress}%`, missed: 'brak logowania', idle: '' },

  },

  activity: {

    tasks: (count: number) => `${count} ${polishPlural(count, 'zadanie', 'zadania', 'zadań')}`,
    inYear: (tasks: string, year: string) => `${tasks} w ${year} roku`,
    onDay: (tasks: string, day: number, month: string) => `${tasks}, ${day} ${month}`,
    topTopics: 'Najczęściej ćwiczysz:',

  },

  profileQr: {

    label: (name: string) => `Kod QR profilu ${name}`,
    title: 'Udostępnij swój profil',

  },

  scanner: {

    title: 'Skanuj profil',
    hint: 'Skieruj aparat na kod QR profilu Mathness.',
    noPermission: 'Do skanowania kodów potrzebny jest dostęp do aparatu.',
    notAvailable: 'Skaner wymaga nowszej wersji aplikacji.',
    invalid: 'To nie jest kod profilu Mathness.',
    invalidLink: 'Ten link do profilu jest nieprawidłowy.',
    allowCamera: 'Zezwól na aparat',
    openSettings: 'Otwórz ustawienia',
    profileTitle: 'Profil',
    memberSince: (date: string) => `W Mathness od ${date}`,
    currentStreak: 'Seria',
    bestStreak: 'Rekord',
    scanAnother: 'Skanuj kolejny',

  },

  topics: {

    numbers: 'Liczby rzeczywiste',
    algebra: 'Wyrażenia algebraiczne',
    equations: 'Równania i nierówności',
    systems: 'Układy równań',
    functions: 'Funkcje',
    sequences: 'Ciągi',
    trigonometry: 'Trygonometria',
    planimetry: 'Planimetria',
    analytic: 'Geometria analityczna',
    stereometry: 'Stereometria',
    combinatorics: 'Kombinatoryka',
    probability: 'Prawdopodobieństwo i statystyka',

  },

  challenges: {

    title: 'Wyzwanie dnia.',
    description: (count: number) => `${count} ${polishPlural(count, 'zadanie', 'zadania', 'zadań')} z różnych działów matury.`,
    score: (correct: number, count: number) => `Wynik: ${correct} z ${count}.`,
    tomorrow: 'Nowy zestaw będzie dostępny jutro.',
    start: 'Zacznij wyzwanie',
    resume: 'Kontynuuj wyzwanie',
    progress: (answered: number, count: number) => `Rozwiązane zadania: ${answered} z ${count}`,
    task: (task: number, count: number) => `Zadanie ${task} z ${count}`,
    todo: 'Do zrobienia',
    correct: 'Poprawnie',
    wrong: 'Błędnie',
    correctAnswer: 'poprawna odpowiedź',
    wrongAnswer: 'Twoja odpowiedź, błędna',
    check: 'Sprawdź odpowiedź',
    next: 'Następne zadanie',
    showResult: 'Zobacz wynik',
    done: 'Wróć do wyzwań',
    solution: 'Rozwiązanie',
    saveError: 'Nie udało się zapisać odpowiedzi. Spróbuj ponownie.',
    results: { perfect: 'Wszystkie odpowiedzi poprawne', good: 'Dobry wynik', weak: 'Wyzwanie ukończone' },
    difficulty: { easy: 'Łatwe', medium: 'Średnie', hard: 'Trudne' },
    hints: 'Wskazówki',
    showHints: 'Pokaż wskazówki',
    openScratchpad: 'Otwórz brudnopis',

  },

  taskBank: {

    title: 'Działy',
    description: 'Zadania maturalne pogrupowane według działów.',
    taskCount: (count: number) => `${count} ${polishPlural(count, 'zadanie', 'zadania', 'zadań')}`,
    solvedCount: (solved: number, count: number) => `Rozwiązane: ${solved} z ${count}`,
    loadError: 'Nie udało się pobrać zadań. Sprawdź połączenie z internetem.',
    retry: 'Spróbuj ponownie',
    outdated: 'Są nowe zadania, ale wymagają nowszej wersji aplikacji. Zaktualizuj aplikację, aby je zobaczyć.',
    topicError: 'Nie udało się pobrać wszystkich zadań z tego działu.',
    task: (number: string) => `Zadanie ${number}`,
    points: (points: number) => `${points} pkt`,
    types: { choice: 'Zamknięte', truefalse: 'Prawda / fałsz', fill: 'Uzupełnij', open: 'Otwarte', proof: 'Dowód' },
    todo: 'Do zrobienia',
    correct: 'Poprawnie',
    wrong: 'Błędnie',
    statementTrue: 'P',
    statementFalse: 'F',
    statementTrueLabel: 'Prawda',
    statementFalseLabel: 'Fałsz',
    statement: (index: number) => `Stwierdzenie ${index}`,
    answerLabel: 'Twoja odpowiedź',
    answerPlaceholder: 'Wpisz odpowiedź',
    check: 'Sprawdź odpowiedź',
    showSolution: 'Pokaż rozwiązanie',
    selfCheck: 'Porównaj ze swoim rozwiązaniem. Czy masz dobrze?',
    markCorrect: 'Mam dobrze',
    markWrong: 'Mam źle',
    next: 'Następne zadanie',
    backToTopic: 'Wróć do działu',
    answer: 'Odpowiedź',
    acceptedAnswer: (answer: string) => `Poprawna odpowiedź: ${answer}`,
    solution: 'Rozwiązanie',

  },

  hints: hints.pl,

  scratchpad: {

    task: 'Polecenie',
    close: 'Zamknij brudnopis',
    placeholder: 'Obliczenia',
    empty: 'Brudnopis, pusty',
    content: (text: string) => `Brudnopis: ${text}`,
    insertResult: (result: string) => `Wstaw wynik: ${result}`,
    decimal: ',',
    left: 'Kursor w lewo',
    right: 'Kursor w prawo',
    undo: 'Cofnij',
    clear: 'Wyczyść brudnopis',
    backspace: 'Usuń znak',
    enter: 'Nowa linia',
    power: 'Potęga',
    numbers: 'Cyfry',
    symbols: 'Symbole',

  },

  problems: {

    tan: 'tg',
    value: 'Oblicz wartość wyrażenia.',
    number: 'Której liczbie jest równe to wyrażenie?',
    percentChange: (up: number, down: number) => `Cenę towaru podniesiono o ${up}%, a potem nową cenę obniżono o ${down}%. Jak zmieniła się cena początkowa?`,
    rose: (percent: number) => `wzrosła o ${percent}%`,
    fell: (percent: number) => `zmalała o ${percent}%`,
    unchanged: 'nie zmieniła się',
    expression: 'Któremu wyrażeniu jest ono równe dla każdej liczby x?',
    valueAt: (x: string) => `Oblicz wartość wyrażenia dla x = ${x}.`,
    equationRoots: 'Wskaż zbiór wszystkich rozwiązań równania.',
    inequality: 'Wskaż zbiór wszystkich rozwiązań nierówności.',
    system: 'Wskaż rozwiązanie układu równań.',
    check: 'Sprawdzenie:',
    vertex: 'Wskaż współrzędne wierzchołka paraboli.',
    lineThrough: (first: string, second: string) => `Wykres funkcji liniowej f przechodzi przez punkty ${first} i ${second}. Wskaż wzór tej funkcji.`,
    arithmetic: (term: string) => `W ciągu arytmetycznym (aₙ) dane są dwa wyrazy. Oblicz ${term}.`,
    geometric: (term: string) => `W ciągu geometrycznym (aₙ) dane są pierwszy wyraz i iloraz. Oblicz ${term}.`,
    trigRatio: (ratio: string) => `Kąt α jest ostry. Oblicz ${ratio}.`,
    inscribed: (angle: number) => `Kąt środkowy okręgu ma miarę ${angle}°. Ile stopni ma kąt wpisany oparty na tym samym łuku?`,
    isosceles: (angle: number) => `W trójkącie równoramiennym kąt między ramionami ma miarę ${angle}°. Ile stopni ma kąt przy podstawie?`,
    hypotenuse: (a: number, b: number) => `Przyprostokątne trójkąta prostokątnego mają długości ${a} i ${b}. Oblicz długość przeciwprostokątnej.`,
    leg: (hypotenuse: number, leg: number) => `W trójkącie prostokątnym przeciwprostokątna ma długość ${hypotenuse}, a jedna z przyprostokątnych ${leg}. Oblicz długość drugiej przyprostokątnej.`,
    midpoint: 'Wskaż środek odcinka AB.',
    distance: 'Oblicz długość odcinka AB.',
    perpendicular: 'Wskaż współczynnik kierunkowy prostej prostopadłej do podanej prostej.',
    parallel: 'Wskaż współczynnik kierunkowy prostej równoległej do podanej prostej.',
    cubeDiagonal: (edge: number) => `Krawędź sześcianu ma długość ${edge}. Oblicz długość przekątnej tego sześcianu.`,
    faceDiagonal: (edge: number) => `Krawędź sześcianu ma długość ${edge}. Oblicz długość przekątnej jego ściany.`,
    cylinder: (radius: number, height: number) => `Promień podstawy walca jest równy ${radius}, a wysokość ${height}. Oblicz objętość walca.`,
    cone: (radius: number, height: number) => `Promień podstawy stożka jest równy ${radius}, a wysokość ${height}. Oblicz objętość stożka.`,
    digits: (digits: string, repeats: boolean) => `Ile jest liczb trzycyfrowych o cyfrach ze zbioru ${digits}, jeśli cyfry ${repeats ? 'mogą' : 'nie mogą'} się powtarzać?`,
    handshakes: (people: number) => `W spotkaniu bierze udział ${people} osób. Każda wita się z każdą inną dokładnie raz. Ile jest wszystkich powitań?`,
    dice: (sum: number) => `Rzucamy dwa razy symetryczną sześcienną kostką. Jakie jest prawdopodobieństwo, że suma oczek będzie równa ${sum}?`,
    urn: (white: number, black: number, red: number) => `W urnie są kule: białe (${white}), czarne (${black}) i czerwone (${red}). Losujemy jedną. Jakie jest prawdopodobieństwo, że będzie biała?`,
    mean: 'Oblicz średnią arytmetyczną podanych liczb.',
    median: 'Wyznacz medianę podanych liczb.',
    sorted: (values: string) => `Rosnąco: ${values}`,
    medianIs: (median: number) => `Środkowa liczba to ${median}.`,

  },

  accounts: {

    title: 'Konta',
    subtitle: 'na tym urządzeniu',
    active: (name: string) => `${name}, aktywne konto`,
    add: 'Dodaj konto',

  },

  onboarding: {

    progress: (step: number, count: number) => `Krok ${step} z ${count}`,
    next: 'Dalej',
    start: 'Utwórz konto',
    creating: 'Tworzenie konta',
    createError: 'Nie udało się zapisać konta. Spróbuj ponownie.',

    language: { lead: 'Witaj w Mathness.', title: 'Wybierz język.' },

    name: { lead: 'Twój profil.', title: 'Podaj imię lub pseudonim.', label: 'Nazwa', placeholder: 'np. Ola' },

    avatar: {

      title: 'wybierz awatar.',
      orb: 'Kolor tła',
      symbol: 'Symbol',
      showMore: 'Pokaż więcej',
      showLess: 'Pokaż mniej',
      separator: 'Albo ustaw własny',
      pickPhoto: 'Wybierz z galerii',
      changePhoto: 'Zmień zdjęcie',
      removePhoto: 'Usuń zdjęcie',
      photoError: 'Nie udało się otworzyć galerii. Spróbuj ponownie.',

    },

    theme: {

      lead: 'Wygląd.',
      title: 'Możesz go później zmienić w ustawieniach.',
      color: 'Kolor',
      mode: 'Tryb',
      modes: { system: 'System', light: 'Jasny', dark: 'Ciemny' },

    },

    settings: {

      lead: 'Ostatni krok.',
      title: 'Ustaw powiadomienia i wibracje.',

    },

  },

  accountMenu: {

    open: (name: string) => `Konto ${name}, otwórz menu`,
    title: 'Menu konta',
    switchAccount: 'Przełącz konto',
    scanProfile: 'Skanuj profil',
    settings: 'Ustawienia',

  },

  sessions: {

    dial: 'Czas sesji',
    idle: 'Ustaw minuty i sekundy',
    running: 'Skupienie',
    paused: 'Pauza',
    labelPlaceholder: 'Nad czym pracujesz?',
    editLabelHint: 'Stuknij dwukrotnie, aby zmienić nazwę',
    untitled: 'Sesja nauki',
    start: 'Rozpocznij sesję',
    pause: 'Wstrzymaj sesję',
    resume: 'Wznów sesję',
    finish: 'Zakończ i zapisz sesję',
    reset: 'Wyzeruj timer',
    minutes: (count: number) => `${count} min`,
    history: 'Historia',
    today: (hours: number, minutes: number) => `Dziś ${hours > 0 ? `${hours} godz. ` : ''}${minutes} min`,
    historyEmpty: 'Ukończone sesje pojawią się tutaj. Ustaw czas i naciśnij start.',
    completed: 'Ukończona',
    stopped: 'Przerwana',
    doneTitle: 'Sesja zakończona',
    doneBody: (minutes: number) => `${minutes} min skupienia. Zrób krótką przerwę.`,
    liveText: (time: string) => `do ${time}`,
    blockedToast: 'Ta aplikacja jest zablokowana do końca sesji.',
    guardTitle: 'Podczas sesji',
    dnd: 'Nie przeszkadzać',
    dndHint: 'Wycisza powiadomienia na czas sesji.',
    blocking: 'Blokuj rozpraszacze',
    blockingHint: 'Instagram, TikTok, YouTube i podobne zamkną się od razu po otwarciu.',
    needsAccess: 'Dotknij, aby nadać dostęp w ustawieniach.',

  },

  notes: {

    title: 'Moje notatki',
    filters: { all: 'Wszystkie', important: 'Polubione', todo: 'Do zrobienia' },
    emptyTitle: 'Nie masz jeszcze notatek.',
    emptyDescription: 'Zapisz wzór, plan nauki albo listę rzeczy do powtórki.',
    emptyFilter: 'Brak notatek w tym widoku.',
    add: 'Dodaj notatkę',
    untitled: 'Bez tytułu',
    edited: (when: string) => `Edytowano ${when}`,
    ago: {

      now: 'przed chwilą',
      minutes: (count: number) => `${count} min temu`,
      hours: (count: number) => `${count} godz. temu`,
      days: (count: number) => `${count} ${count === 1 ? 'dzień' : 'dni'} temu`,

    },
    moreItems: (count: number) => `i ${count} więcej`,
    markImportant: 'Polub notatkę',
    unmarkImportant: 'Usuń z polubionych',
    titlePlaceholder: 'Tytuł',
    bodyPlaceholder: 'Zacznij pisać…',
    itemPlaceholder: 'Nowy punkt',
    addItem: 'Dodaj punkt',
    removeItem: 'Usuń punkt',
    toChecklist: 'Zamień na listę',
    toText: 'Zamień na tekst',
    addPhoto: 'Dodaj zdjęcie',
    removePhoto: 'Usuń zdjęcie',
    photoError: 'Nie udało się dodać zdjęcia. Spróbuj ponownie.',
    color: 'Kolor notatki',
    colors: { orange: 'Pomarańczowy', yellow: 'Żółty', cream: 'Kremowy', green: 'Zielony', blue: 'Niebieski', pink: 'Różowy' },
    delete: 'Usuń notatkę',
    save: 'Zapisz notatkę',
    previous: 'Poprzednia',
    next: 'Następna',
    dragHint: 'Przytrzymaj notatkę, żeby ją przesunąć. Upuść ją na inną, żeby je zgrupować.',
    group: {

      untitled: 'Nowa grupa',
      count: (count: number) => `${count} ${polishPlural(count, 'notatka', 'notatki', 'notatek')}`,
      label: (title: string, count: string) => `Grupa ${title}, ${count}`,
      back: 'Wróć do wszystkich notatek',
      titlePlaceholder: 'Nazwa grupy',
      ungroup: 'Rozgrupuj',
      removeFromGroup: 'Wyjmij z grupy',

    },

  },

  settings: {

    title: 'Ustawienia',
    avatarAnimation: 'Animowane avatary',
    avatarAnimationHint: 'Kolory w tle avatara płynnie się poruszają',
    haptics: 'Wibracje',
    hapticsHint: 'Krótka wibracja przy dotknięciu przycisków',
    reminders: 'Przypomnienia',
    remindersHint: (hour: number) => `Codziennie o ${hour}:00`,
    remindersError: 'Nie udało się zmienić przypomnień. Sprawdź zgodę na powiadomienia w ustawieniach telefonu.',
    tagline: 'Matematyka do matury, zadanie po zadaniu',
    appIcon: 'Ikona aplikacji',
    appIconHint: 'Wybierz kolor ikony na ekranie głównym',
    iconNightly: 'Nightly',
    showMore: 'Pokaż więcej',
    color: 'Kolor',
    mode: 'Tryb',
    modeHint: 'Jasny, ciemny albo jak w telefonie',
    language: 'Język',
    languageHint: 'Język aplikacji i przypomnień',
    github: 'Kod źródłowy na GitHubie',
    showLess: 'Pokaż mniej',
    version: (version: string) => `v${version}`,
    copyright: (year: number) => `© ${year} idoes. Wszelkie prawa zastrzeżone.`

  },

  reminder: { title: 'Codzienne wyzwanie', body: 'Nowy zestaw zadań maturalnych jest gotowy.' },

  palettes: { ocean: 'Ocean', aurora: 'Zorza', violet: 'Fiolet', rose: 'Róż', sunset: 'Zachód', graphite: 'Grafit' },

  orbs: { blue: 'Niebieski', teal: 'Morski', violet: 'Fioletowy', pink: 'Różowy', orange: 'Pomarańczowy', lime: 'Limonkowy' },

  avatars: {

    pi: 'Liczba pi',
    sqrt: 'Pierwiastek',
    sigma: 'Suma',
    integral: 'Całka',
    infinity: 'Nieskończoność',
    delta: 'Delta',
    lambda: 'Lambda',
    omega: 'Omega',
    percent: 'Procent',
    plus: 'Plus',
    times: 'Mnożenie',
    divide: 'Dzielenie',

  },

}

export type Strings = typeof pl

const en: Strings = {

  common: {

    loading: 'Loading',
    close: 'Close',
    back: 'Back',

  },

  error: {

    title: 'Something went wrong.',
    description: "Try again. If that doesn't help, close the app and open it again.",
    retry: 'Try again',

  },

  home: {

    notifications: 'Notifications',
    unreadNotifications: 'Notifications, new ones waiting',
    greeting: (name) => `Hi, ${name}`,
    seeAnswers: 'See your answers',
    notificationsEmpty: 'No new notifications.',
    notificationsOff: (hour) => `Turn on reminders to get notified about the new challenge every day at ${hour}:00.`,
    notificationsOn: (hour) => `Challenge reminders arrive every day at ${hour}:00.`,
    enableReminders: 'Turn on reminders',

  },

  tabs: {

    home: 'Tasks',
    calendar: 'Calendar',
    challenges: 'Challenges',
    sessions: 'Sessions',
    notes: 'Notes',

  },

  calendar: {

    months: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
    monthsInDate: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
    weekdays: ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'],
    previousMonth: 'Previous month',
    nextMonth: 'Next month',
    streak: (count) => `Streak: ${count} ${count === 1 ? 'day' : 'days'}`,
    day: { logged: (progress) => `logged in, daily goal ${progress}%`, missed: 'no login', idle: '' },

  },

  activity: {

    tasks: (count) => `${count} ${count === 1 ? 'task' : 'tasks'}`,
    inYear: (tasks, year) => `${tasks} in ${year}`,
    onDay: (tasks, day, month) => `${tasks}, ${day} ${month}`,
    topTopics: 'Top topics:',

  },

  profileQr: {

    label: (name) => `QR code for ${name}'s profile`,
    title: 'Share your profile',

  },

  scanner: {

    title: 'Scan profile',
    hint: 'Point your camera at a Mathness profile QR code.',
    noPermission: 'Scanning codes needs camera access.',
    notAvailable: 'The scanner needs a newer version of the app.',
    invalid: 'This is not a Mathness profile code.',
    invalidLink: 'This profile link is not valid.',
    allowCamera: 'Allow camera',
    openSettings: 'Open settings',
    profileTitle: 'Profile',
    memberSince: (date) => `On Mathness since ${date}`,
    currentStreak: 'Streak',
    bestStreak: 'Best',
    scanAnother: 'Scan another',

  },

  topics: {

    numbers: 'Real numbers',
    algebra: 'Algebraic expressions',
    equations: 'Equations and inequalities',
    systems: 'Systems of equations',
    functions: 'Functions',
    sequences: 'Sequences',
    trigonometry: 'Trigonometry',
    planimetry: 'Plane geometry',
    analytic: 'Analytic geometry',
    stereometry: 'Solid geometry',
    combinatorics: 'Combinatorics',
    probability: 'Probability and statistics',

  },

  challenges: {

    title: 'Daily challenge.',
    description: (count) => `${count} ${count === 1 ? 'task' : 'tasks'} from different exam topics.`,
    score: (correct, count) => `Score: ${correct} out of ${count}.`,
    tomorrow: 'A new set will be available tomorrow.',
    start: 'Start challenge',
    resume: 'Continue challenge',
    progress: (answered, count) => `Tasks solved: ${answered} of ${count}`,
    task: (task, count) => `Task ${task} of ${count}`,
    todo: 'To do',
    correct: 'Correct',
    wrong: 'Incorrect',
    correctAnswer: 'correct answer',
    wrongAnswer: 'your answer, wrong',
    check: 'Check answer',
    next: 'Next task',
    showResult: 'See your score',
    done: 'Back to challenges',
    solution: 'Solution',
    saveError: "We couldn't save your answer. Try again.",
    results: { perfect: 'All answers correct', good: 'Good result', weak: 'Challenge complete' },
    difficulty: { easy: 'Easy', medium: 'Medium', hard: 'Hard' },
    hints: 'Hints',
    showHints: 'Show hints',
    openScratchpad: 'Open scratchpad',

  },

  taskBank: {

    title: 'Topics',
    description: 'Exam tasks grouped by topic.',
    taskCount: (count) => `${count} ${count === 1 ? 'task' : 'tasks'}`,
    solvedCount: (solved, count) => `Solved: ${solved} of ${count}`,
    loadError: "We couldn't download the tasks. Check your internet connection.",
    retry: 'Try again',
    outdated: 'There are new tasks, but they need a newer version of the app. Update the app to see them.',
    topicError: "We couldn't download every task in this topic.",
    task: (number) => `Task ${number}`,
    points: (points) => `${points} ${points === 1 ? 'pt' : 'pts'}`,
    types: { choice: 'Multiple choice', truefalse: 'True / false', fill: 'Fill in', open: 'Open', proof: 'Proof' },
    todo: 'To do',
    correct: 'Correct',
    wrong: 'Incorrect',
    statementTrue: 'T',
    statementFalse: 'F',
    statementTrueLabel: 'True',
    statementFalseLabel: 'False',
    statement: (index) => `Statement ${index}`,
    answerLabel: 'Your answer',
    answerPlaceholder: 'Type your answer',
    check: 'Check answer',
    showSolution: 'Show solution',
    selfCheck: 'Compare it with your own solution. Did you get it right?',
    markCorrect: 'I got it right',
    markWrong: 'I got it wrong',
    next: 'Next task',
    backToTopic: 'Back to topic',
    answer: 'Answer',
    acceptedAnswer: (answer) => `Correct answer: ${answer}`,
    solution: 'Solution',

  },

  hints: hints.en,

  scratchpad: {

    task: 'Task',
    close: 'Close scratchpad',
    placeholder: 'Working',
    empty: 'Scratchpad, empty',
    content: (text) => `Scratchpad: ${text}`,
    insertResult: (result) => `Insert result: ${result}`,
    decimal: '.',
    left: 'Move cursor left',
    right: 'Move cursor right',
    undo: 'Undo',
    clear: 'Clear scratchpad',
    backspace: 'Delete character',
    enter: 'New line',
    power: 'Power',
    numbers: 'Numbers',
    symbols: 'Symbols',

  },

  problems: {

    tan: 'tan',
    value: 'Find the value of the expression.',
    number: 'Which number is this expression equal to?',
    percentChange: (up, down) => `A price went up by ${up}%, and then the new price went down by ${down}%. How did the original price change?`,
    rose: (percent) => `rose by ${percent}%`,
    fell: (percent) => `fell by ${percent}%`,
    unchanged: 'stayed the same',
    expression: 'Which expression is it equal to for every number x?',
    valueAt: (x) => `Find the value of the expression for x = ${x}.`,
    equationRoots: 'Choose the set of all solutions of the equation.',
    inequality: 'Choose the set of all solutions of the inequality.',
    system: 'Choose the solution of the system of equations.',
    check: 'Check:',
    vertex: 'Choose the vertex of the parabola.',
    lineThrough: (first, second) => `The graph of a linear function f passes through ${first} and ${second}. Choose its formula.`,
    arithmetic: (term) => `Two terms of an arithmetic sequence (aₙ) are given. Find ${term}.`,
    geometric: (term) => `The first term and the ratio of a geometric sequence (aₙ) are given. Find ${term}.`,
    trigRatio: (ratio) => `The angle α is acute. Find ${ratio}.`,
    inscribed: (angle) => `A central angle of a circle measures ${angle}°. What is the inscribed angle on the same arc?`,
    isosceles: (angle) => `In an isosceles triangle, the angle between the equal sides is ${angle}°. What is each base angle?`,
    hypotenuse: (a, b) => `The legs of a right triangle are ${a} and ${b}. Find the hypotenuse.`,
    leg: (hypotenuse, leg) => `In a right triangle, the hypotenuse is ${hypotenuse} and one leg is ${leg}. Find the other leg.`,
    midpoint: 'Choose the midpoint of segment AB.',
    distance: 'Find the length of segment AB.',
    perpendicular: 'Choose the slope of a line perpendicular to the given line.',
    parallel: 'Choose the slope of a line parallel to the given line.',
    cubeDiagonal: (edge) => `A cube has edge ${edge}. Find its space diagonal.`,
    faceDiagonal: (edge) => `A cube has edge ${edge}. Find the diagonal of one of its faces.`,
    cylinder: (radius, height) => `A cylinder has base radius ${radius} and height ${height}. Find its volume.`,
    cone: (radius, height) => `A cone has base radius ${radius} and height ${height}. Find its volume.`,
    digits: (digits, repeats) => `How many three-digit numbers use digits from ${digits} if digits ${repeats ? 'can' : 'cannot'} repeat?`,
    handshakes: (people) => `${people} people are at a meeting. Each greets every other person exactly once. How many greetings are there?`,
    dice: (sum) => `A fair six-sided die is rolled twice. What is the probability that the sum is ${sum}?`,
    urn: (white, black, red) => `An urn holds ${white} white, ${black} black and ${red} red balls. One is drawn. What is the probability that it is white?`,
    mean: 'Find the mean of the numbers.',
    median: 'Find the median of the numbers.',
    sorted: (values) => `In order: ${values}`,
    medianIs: (median) => `The middle number is ${median}.`,

  },

  accounts: {

    title: 'Accounts',
    subtitle: 'on this device',
    active: (name) => `${name}, active account`,
    add: 'Add account',

  },

  onboarding: {

    progress: (step, count) => `Step ${step} of ${count}`,
    next: 'Next',
    start: 'Create account',
    creating: 'Creating account',
    createError: "We couldn't save your account. Try again.",

    language: { lead: 'Welcome to Mathness.', title: 'Choose your language.' },

    name: { lead: 'Your profile.', title: 'Enter your name or nickname.', label: 'Name', placeholder: 'e.g. Alex' },

    avatar: {

      title: 'choose your avatar.',
      orb: 'Background colour',
      symbol: 'Symbol',
      showMore: 'See more',
      showLess: 'See less',
      separator: 'Or choose your own',
      pickPhoto: 'Pick from gallery',
      changePhoto: 'Change photo',
      removePhoto: 'Remove photo',
      photoError: "We couldn't open your gallery. Try again.",

    },

    theme: {

      lead: 'Appearance.',
      title: 'You can change it later in settings.',
      color: 'Colour',
      mode: 'Mode',
      modes: { system: 'System', light: 'Light', dark: 'Dark' },

    },

    settings: {

      lead: 'Last step.',
      title: 'Set up notifications and haptics.',

    },

  },

  accountMenu: {

    open: (name) => `Account ${name}, open menu`,
    title: 'Account menu',
    switchAccount: 'Switch account',
    scanProfile: 'Scan profile',
    settings: 'Settings',

  },

  sessions: {

    dial: 'Session length',
    idle: 'Set minutes and seconds',
    running: 'Focus',
    paused: 'Paused',
    labelPlaceholder: 'What are you working on?',
    editLabelHint: 'Double-tap to rename',
    untitled: 'Study session',
    start: 'Start session',
    pause: 'Pause session',
    resume: 'Resume session',
    finish: 'Finish and save session',
    reset: 'Reset timer',
    minutes: (count) => `${count} min`,
    history: 'History',
    today: (hours, minutes) => `Today ${hours > 0 ? `${hours} h ` : ''}${minutes} min`,
    historyEmpty: 'Finished sessions show up here. Set a time and press start.',
    completed: 'Finished',
    stopped: 'Stopped',
    doneTitle: 'Session finished',
    doneBody: (minutes) => `${minutes} min of focus. Take a short break.`,
    liveText: (time) => `until ${time}`,
    blockedToast: 'This app is blocked until the session ends.',
    guardTitle: 'During a session',
    dnd: 'Do not disturb',
    dndHint: 'Silences notifications for the session.',
    blocking: 'Block distractions',
    blockingHint: 'Instagram, TikTok, YouTube and similar apps close as soon as they open.',
    needsAccess: 'Tap to grant access in settings.',

  },

  notes: {

    title: 'My notes',
    filters: { all: 'All', important: 'Liked', todo: 'To-do' },
    emptyTitle: 'No notes yet.',
    emptyDescription: 'Save a formula, a study plan or a list of things to revise.',
    emptyFilter: 'No notes in this view.',
    add: 'Add note',
    untitled: 'Untitled',
    edited: (when) => `Edited ${when}`,
    ago: {

      now: 'just now',
      minutes: (count) => `${count} min ago`,
      hours: (count) => `${count} h ago`,
      days: (count) => `${count} ${count === 1 ? 'day' : 'days'} ago`,

    },
    moreItems: (count) => `and ${count} more`,
    markImportant: 'Like note',
    unmarkImportant: 'Remove from liked',
    titlePlaceholder: 'Title',
    bodyPlaceholder: 'Start writing…',
    itemPlaceholder: 'New item',
    addItem: 'Add item',
    removeItem: 'Remove item',
    toChecklist: 'Turn into a list',
    toText: 'Turn into text',
    addPhoto: 'Add photo',
    removePhoto: 'Remove photo',
    photoError: "We couldn't add the photo. Try again.",
    color: 'Note colour',
    colors: { orange: 'Orange', yellow: 'Yellow', cream: 'Cream', green: 'Green', blue: 'Blue', pink: 'Pink' },
    delete: 'Delete note',
    save: 'Save note',
    previous: 'Previous',
    next: 'Next',
    dragHint: 'Hold a note to move it. Drop it on another to group them.',
    group: {

      untitled: 'New group',
      count: (count) => `${count} ${count === 1 ? 'note' : 'notes'}`,
      label: (title, count) => `Group ${title}, ${count}`,
      back: 'Back to all notes',
      titlePlaceholder: 'Group name',
      ungroup: 'Ungroup',
      removeFromGroup: 'Remove from group',

    },

  },

  settings: {

    title: 'Settings',
    avatarAnimation: 'Animated avatars',
    avatarAnimationHint: 'The colours behind your avatar move gently',
    haptics: 'Haptics',
    hapticsHint: 'A short vibration when you tap buttons',
    reminders: 'Reminders',
    remindersHint: (hour) => `Every day at ${hour}:00`,
    remindersError: "We couldn't change reminders. Check notification access in your phone settings.",
    tagline: 'Exam math, one task at a time',
    appIcon: 'App icon',
    appIconHint: 'Pick the icon colour on your home screen',
    iconNightly: 'Nightly',
    showMore: 'See more',
    color: 'Colour',
    mode: 'Mode',
    modeHint: 'Light, dark or follow your phone',
    language: 'Language',
    languageHint: 'Language of the app and reminders',
    github: 'Source code on GitHub',
    showLess: 'See less',
    version: (version) => `v${version}`,
    copyright: (year) => `© ${year} idoes. All rights reserved.`

  },

  reminder: { title: 'Daily challenge', body: 'A new set of exam tasks is ready.' },

  palettes: { ocean: 'Ocean', aurora: 'Aurora', violet: 'Violet', rose: 'Rose', sunset: 'Sunset', graphite: 'Graphite' },

  orbs: { blue: 'Blue', teal: 'Teal', violet: 'Violet', pink: 'Pink', orange: 'Orange', lime: 'Lime' },

  avatars: {

    pi: 'Pi',
    sqrt: 'Square root',
    sigma: 'Sum',
    integral: 'Integral',
    infinity: 'Infinity',
    delta: 'Delta',
    lambda: 'Lambda',
    omega: 'Omega',
    percent: 'Percent',
    plus: 'Plus',
    times: 'Multiply',
    divide: 'Divide',

  },

}

export const strings = { pl, en }

export type Language = keyof typeof strings

export function deviceLanguage(): Language {

  return Intl.DateTimeFormat().resolvedOptions().locale.toLowerCase().startsWith('pl') ? 'pl' : 'en'

}