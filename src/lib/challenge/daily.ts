import type { Strings } from '@/i18n/strings'
import { topicIds } from '@/theme/topics'
import { createProblem } from './problems'
import { createRandom } from './random'

export const CHALLENGE_SIZE = 5

export function createDailyChallenge(date: string, t: Strings['problems']) {

  return createRandom(date)
    .shuffle(topicIds)
    .slice(0, CHALLENGE_SIZE)
    .map((topic, slot) => createProblem(topic, createRandom(`${date}/${slot}`), t))

}