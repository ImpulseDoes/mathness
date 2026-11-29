export const tabs = [

  { name: 'home', route: 'index', href: '/', icon: 'home' },
  { name: 'calendar', route: 'calendar', href: '/calendar', icon: 'calendar' },
  { name: 'challenges', route: 'challenges', href: '/challenges', icon: 'trophy' },
  { name: 'settings', route: 'settings', href: '/settings', icon: 'settings' },

] as const

export type Tab = (typeof tabs)[number]