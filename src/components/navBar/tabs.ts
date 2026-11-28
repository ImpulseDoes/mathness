export const tabs = [

  { name: 'home', href: '/', icon: 'home' },
  { name: 'topics', href: '/topics', icon: 'book' },
  { name: 'progress', href: '/progress', icon: 'chart' },
  { name: 'settings', href: '/settings', icon: 'settings' },

] as const

export type Tab = (typeof tabs)[number]