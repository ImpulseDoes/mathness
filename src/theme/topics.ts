import type { Strings } from '@/i18n/strings'
import type { AvatarOption } from './avatars'

export type TopicId = keyof Strings['topics']

export const topicSymbols: Record<TopicId, AvatarOption['id']> = {

  addition: 'plus',
  multiplication: 'times',
  division: 'divide',
  percentages: 'percent',
  roots: 'sqrt',
  geometry: 'pi',

}

export function isTopicId(id: string): id is TopicId {

  return id in topicSymbols

}