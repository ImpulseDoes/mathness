export function partOfDay(date = new Date()) {

  const hour = date.getHours()

  return hour >= 5 && hour < 18 ? 'day' : 'evening'

}

export function formatToday(locale: string, date = new Date()) {

  const weekday = date.toLocaleDateString(locale, { weekday: 'long' })

  return {

    weekday: weekday.charAt(0).toUpperCase() + weekday.slice(1),
    day: date.toLocaleDateString(locale, { day: 'numeric', month: 'long' }),

  }

}

export function formatShortDate(locale: string, date: Date) {

  return date.toLocaleDateString(locale, { day: 'numeric', month: 'short', year: 'numeric' })

}