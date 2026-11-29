export const tabs = [

  { name: 'home', route: 'index', href: '/', icon: 'tasks' },
  { name: 'calendar', route: 'calendar', href: '/calendar', icon: 'calendar' },
  { name: 'challenges', route: 'challenges', href: '/challenges', icon: 'trophy' },
  { name: 'sessions', route: 'sessions', href: '/sessions', icon: 'timer' },
  { name: 'notes', route: 'notes', href: '/notes', icon: 'note' },

] as const

export type Tab = (typeof tabs)[number]