import type { Strings } from '@/i18n/strings'
import type { AvatarOption } from './avatars'

export type TopicId = keyof Strings['topics']

export const topicSymbols: Record<TopicId, AvatarOption['id']> = {

  numbers: 'sqrt',
  algebra: 'times',
  equations: 'delta',
  systems: 'plus',
  functions: 'lambda',
  sequences: 'sigma',
  trigonometry: 'omega',
  planimetry: 'pi',
  analytic: 'divide',
  stereometry: 'integral',
  combinatorics: 'infinity',
  probability: 'percent',

}

export const topicIds = Object.keys(topicSymbols) as TopicId[]

export function isTopicId(id: string): id is TopicId {

  return id in topicSymbols

}