const LOCALE = 'pl-PL'

export function greetingFor(date = new Date()) {

  const hour = date.getHours()

  return hour >= 5 && hour < 18 ? 'Dzień dobry' : 'Dobry wieczór'

}

export function formatToday(date = new Date()) {

  const weekday = date.toLocaleDateString(LOCALE, { weekday: 'long' })

  return {

    weekday: weekday.charAt(0).toUpperCase() + weekday.slice(1),
    day: date.toLocaleDateString(LOCALE, { day: 'numeric', month: 'long' }),

  }

}

export function formatShortDate(date: Date) {

  return date.toLocaleDateString(LOCALE, { day: 'numeric', month: 'short', year: 'numeric' })

}