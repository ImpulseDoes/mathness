const pl = {

  locale: 'pl-PL',

  common: {

    loading: 'Ładowanie',
    close: 'Zamknij',
    back: 'Wstecz',

  },

  home: {

    greeting: { day: 'Dzień dobry', evening: 'Dobry wieczór' },
    timeFor: 'Czas na',
    training: 'trening z matmy',
    ready: 'Zaczynamy?',
    account: 'Konto:',
    offline: 'offline',
    since: 'Od:',
    switchAccount: (name: string) => `Konto ${name}, zmień konto`,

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
    start: 'Zaczynamy',
    creating: 'Tworzę konto',
    createError: 'Nie udało się zapisać konta. Spróbuj ponownie.',

    language: { lead: 'Cześć!', title: 'Wybierz język.' },

    name: { lead: 'Kim jesteś?', title: 'Jaką nazwę wybierasz?', placeholder: 'Twoja nazwa' },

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
      haptics: 'Wibracje',
      hapticsHint: 'Lekkie stuknięcie przy dotyku',
      reminders: 'Przypomnienia',
      remindersHint: (hour: number) => `Codziennie o ${hour}:00`,
      remindersError: 'Nie udało się zmienić przypomnień. Sprawdź zgodę na powiadomienia w ustawieniach telefonu.',

    },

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

  locale: 'en-GB',

  common: {

    loading: 'Loading',
    close: 'Close',
    back: 'Back',

  },

  home: {

    greeting: { day: 'Hello', evening: 'Good evening' },
    timeFor: 'Time for',
    training: 'some maths',
    ready: 'Ready?',
    account: 'Account:',
    offline: 'offline',
    since: 'Since:',
    switchAccount: (name) => `Account ${name}, switch account`,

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
    start: "Let's go",
    creating: 'Creating account',
    createError: "We couldn't save your account. Try again.",

    language: { lead: 'Hello!', title: 'Pick your language.' },

    name: { lead: 'Who are you?', title: 'Pick a name.', placeholder: 'Your name' },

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
      haptics: 'Haptics',
      hapticsHint: 'A light tap when you touch',
      reminders: 'Reminders',
      remindersHint: (hour) => `Every day at ${hour}:00`,
      remindersError: "We couldn't change reminders. Check notification access in your phone settings.",

    },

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