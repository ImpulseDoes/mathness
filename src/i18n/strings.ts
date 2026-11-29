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
    greeting: (name: string) => `Cześć, ${name}!`,
    seeAnswers: 'Zobacz odpowiedzi',
    notificationsEmpty: 'Na razie cisza.',
    notificationsOff: (hour: number) => `Włącz przypomnienie, a codziennie o ${hour}:00 dam Ci znać o nowym wyzwaniu.`,
    notificationsOn: (hour: number) => `Przypomnienie o wyzwaniu przyjdzie codziennie o ${hour}:00.`,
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
    tomorrow: 'Jutro czeka nowy zestaw.',
    start: 'Zacznij wyzwanie',
    resume: 'Kontynuuj wyzwanie',
    progress: (answered: number, count: number) => `Zrobione zadania: ${answered} z ${count}`,
    task: (task: number, count: number) => `Zadanie ${task} z ${count}`,
    todo: 'Do zrobienia',
    correct: 'Dobrze',
    wrong: 'Źle',
    correctAnswer: 'poprawna odpowiedź',
    wrongAnswer: 'Twoja odpowiedź, błędna',
    check: 'Sprawdź odpowiedź',
    next: 'Następne zadanie',
    showResult: 'Zobacz wynik',
    done: 'Wróć do wyzwań',
    solution: 'Rozwiązanie',
    saveError: 'Nie udało się zapisać odpowiedzi. Spróbuj ponownie.',
    results: { perfect: 'Komplet!', good: 'Dobra robota!', weak: 'Zrobione!' },
    difficulty: { easy: 'Łatwe', medium: 'Średnie', hard: 'Trudne' },
    hints: 'Wskazówki',
    showHints: 'Pokaż wskazówki',
    openScratchpad: 'Otwórz brudnopis',

  },

  hints: hints.pl,

  scratchpad: {

    task: 'Polecenie',
    close: 'Zamknij brudnopis',
    placeholder: 'Zacznij liczyć',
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
    creating: 'Tworzę konto',
    createError: 'Nie udało się zapisać konta. Spróbuj ponownie.',

    language: { lead: 'Cześć!', title: 'Wybierz język.' },

    name: { lead: 'Kim jesteś?', title: 'Jaką nazwę wybierasz?', label: 'Nazwa', placeholder: 'np. Ola' },

    avatar: {

      title: 'wybierz swój profil.',
      orb: 'Kolor orba',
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

      lead: 'Twój styl.',
      title: 'Zmienisz go, kiedy chcesz.',
      color: 'Kolor',
      mode: 'Tryb',
      modes: { system: 'System', light: 'Jasny', dark: 'Ciemny' },

    },

    settings: {

      lead: 'Ostatnia rzecz.',
      title: 'Ustaw resztę pod siebie.',

    },

  },

  accountMenu: {

    open: (name: string) => `Konto ${name}, otwórz menu`,
    title: 'Menu konta',
    switchAccount: 'Przełącz konto',
    settings: 'Ustawienia',

  },

  sessions: {

    title: 'Tu zmierzysz czas nauki.',
    description: 'Timer sesji jest w drodze.',

  },

  notes: {

    title: 'Tu zapiszesz swoje notatki.',
    description: 'Notatki są w drodze.',

  },

  settings: {

    title: 'Ustawienia',
    avatarAnimation: 'Animowane avatary',
    avatarAnimationHint: 'Kolory w tle avatara płynnie się poruszają',
    haptics: 'Wibracje',
    hapticsHint: 'Lekkie stuknięcie przy dotyku',
    reminders: 'Przypomnienia',
    remindersHint: (hour: number) => `Codziennie o ${hour}:00`,
    remindersError: 'Nie udało się zmienić przypomnień. Sprawdź zgodę na powiadomienia w ustawieniach telefonu.',

  },

  reminder: { title: 'Czas na matmę', body: 'Kilka minut treningu i masz to z głowy.' },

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
    greeting: (name) => `Hi, ${name}!`,
    seeAnswers: 'See your answers',
    notificationsEmpty: 'All quiet for now.',
    notificationsOff: (hour) => `Turn on a reminder and I will let you know about the new challenge every day at ${hour}:00.`,
    notificationsOn: (hour) => `Your challenge reminder arrives every day at ${hour}:00.`,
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
    tomorrow: 'A new set is waiting tomorrow.',
    start: 'Start challenge',
    resume: 'Continue challenge',
    progress: (answered, count) => `Tasks done: ${answered} of ${count}`,
    task: (task, count) => `Task ${task} of ${count}`,
    todo: 'To do',
    correct: 'Correct',
    wrong: 'Wrong',
    correctAnswer: 'correct answer',
    wrongAnswer: 'your answer, wrong',
    check: 'Check answer',
    next: 'Next task',
    showResult: 'See your score',
    done: 'Back to challenges',
    solution: 'Solution',
    saveError: "We couldn't save your answer. Try again.",
    results: { perfect: 'Full marks!', good: 'Nice work!', weak: 'All done!' },
    difficulty: { easy: 'Easy', medium: 'Medium', hard: 'Hard' },
    hints: 'Hints',
    showHints: 'Show hints',
    openScratchpad: 'Open scratchpad',

  },

  hints: hints.en,

  scratchpad: {

    task: 'Task',
    close: 'Close scratchpad',
    placeholder: 'Start working it out',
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

    language: { lead: 'Hello!', title: 'Pick your language.' },

    name: { lead: 'Who are you?', title: 'Pick a name.', label: 'Name', placeholder: 'e.g. Alex' },

    avatar: {

      title: 'pick your profile.',
      orb: 'Orb colour',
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

      lead: 'Your style.',
      title: 'Change it whenever you like.',
      color: 'Colour',
      mode: 'Mode',
      modes: { system: 'System', light: 'Light', dark: 'Dark' },

    },

    settings: {

      lead: 'One last thing.',
      title: 'Make the rest yours.',

    },

  },

  accountMenu: {

    open: (name) => `Account ${name}, open menu`,
    title: 'Account menu',
    switchAccount: 'Switch account',
    settings: 'Settings',

  },

  sessions: {

    title: 'Track your study time here.',
    description: 'The session timer is on its way.',

  },

  notes: {

    title: 'Keep your notes here.',
    description: 'Notes are on their way.',

  },

  settings: {

    title: 'Settings',
    avatarAnimation: 'Animated avatars',
    avatarAnimationHint: 'The colours behind your avatar move gently',
    haptics: 'Haptics',
    hapticsHint: 'A light tap when you touch',
    reminders: 'Reminders',
    remindersHint: (hour) => `Every day at ${hour}:00`,
    remindersError: "We couldn't change reminders. Check notification access in your phone settings.",

  },

  reminder: { title: 'Time for maths', body: 'A few minutes of practice and you are done.' },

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