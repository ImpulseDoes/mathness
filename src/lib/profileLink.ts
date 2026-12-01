import { avatars } from '@/theme/avatars'
import { orbs } from '@/theme/orbs'

export type SharedProfile = {

  name: string
  avatar: string
  orb: string
  joined: string
  streak: number
  best: number

}

type ProfileParams = Partial<Record<'n' | 'a' | 'o' | 'j' | 's' | 'b', string | string[]>>

const PREFIX = 'mathness://profile?'
const MAX_NAME = 24
const MAX_COUNT = 100000

function single(value: string | string[] | undefined) {

  return Array.isArray(value) ? value[0] : value

}

function readCount(value: string | undefined) {

  if (!value || !/^\d{1,6}$/.test(value)) return null

  const count = Number(value)

  return count <= MAX_COUNT ? count : null

}

export function toJoinedKey(date: Date) {

  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`

}

export function toProfileLink(profile: SharedProfile) {

  const params = [

    ['n', profile.name],
    ['a', profile.avatar],
    ['o', profile.orb],
    ['j', profile.joined],
    ['s', String(profile.streak)],
    ['b', String(profile.best)],

  ]

  return PREFIX + params.map(([key, value]) => `${key}=${encodeURIComponent(value)}`).join('&')

}

export function readProfileParams(params: ProfileParams): SharedProfile | null {

  const name = single(params.n)?.trim().slice(0, MAX_NAME)
  const avatar = single(params.a)
  const orb = single(params.o)
  const joined = single(params.j)
  const streak = readCount(single(params.s))
  const best = readCount(single(params.b))

  if (!name || !joined || !/^\d{4}-(0[1-9]|1[0-2])$/.test(joined) || streak === null || best === null) return null

  return {

    name,
    avatar: (avatars.find((option) => option.id === avatar) ?? avatars[0]).id,
    orb: (orbs.find((option) => option.id === orb) ?? orbs[0]).id,
    joined,
    streak,
    best: Math.max(best, streak),

  }
}

export function parseProfileLink(data: string) {

  if (!data.startsWith(PREFIX)) return null

  const params: Record<string, string> = {}

  for (const pair of data.slice(PREFIX.length).split('&')) {

    const separator = pair.indexOf('=')

    if (separator < 1) continue

    try {

      params[pair.slice(0, separator)] = decodeURIComponent(pair.slice(separator + 1))

    } catch {

      return null

    }
  }

  return readProfileParams(params)

}