import type { Strings } from '@/i18n/strings'
import { localize, type BankTask, type Catalog } from '@/lib/taskBank/types'
import { isTopicId, topicIds, type TopicId } from '@/theme/topics'
import { hintTopics, type HintId } from './hints'
import { createProblem, type Problem } from './problems'
import { createRandom } from './random'

export const CHALLENGE_SIZE = 5

const hintIds = Object.keys(hintTopics) as HintId[]

export function createDailyChallenge(date: string, t: Strings['problems']) {

  return createRandom(date)
    .shuffle(topicIds)
    .slice(0, CHALLENGE_SIZE)
    .map((topic, slot) => createProblem(topic, createRandom(`${date}/${slot}`), t))

}

export function pickDailyPaths(catalog: Catalog, date: string) {

  const daily = catalog.daily ?? {}
  const topics = Object.keys(daily).filter((topic) => isTopicId(topic) && daily[topic].length > 0)

  return createRandom(`bank/${date}`)
    .shuffle(topics)
    .slice(0, CHALLENGE_SIZE)
    .map((topic, slot) => createRandom(`bank/${date}/${slot}`).pick(daily[topic]))

}

export function toBankProblem(path: string, task: BankTask | undefined, catalog: Catalog | null, language: string): Problem | null {

  const topic = path.split('/')[0]

  if (task?.type !== 'choice' || !isTopicId(topic)) return null

  const exam = task.exam ? catalog?.exams[task.exam] : undefined

  return {

    topic: topic as TopicId,
    source: exam ? localize(exam.name, language) : undefined,
    hints: hintIds.filter((hint) => hintTopics[hint] === topic),
    question: task.prompt,
    answers: task.options,
    correct: task.answer,
    solution: task.solution,
    path,
    isMath: true,

  }
}