export type Localized = string | Record<string, string>

export type Exam = {

  name: Localized
  publisher?: string
  date?: string

}

export type CatalogSubtopic = {

  id: string
  name: Localized
  files: string[]

}

export type CatalogTopic = {

  id: string
  name: Localized
  subtopics: CatalogSubtopic[]

}

export type Catalog = {

  api: number
  compatibleVersions: string[]
  baseUrl: string
  exams: Record<string, Exam>
  topics: CatalogTopic[]
  daily?: Record<string, string[]>

}

type TaskBase = {

  id: string
  points: number
  prompt: string
  solution: string
  exam?: string
  number?: string
  variant?: string

}

export type ChoiceTask = TaskBase & { type: 'choice', options: string[], answer: number }

export type TrueFalseTask = TaskBase & { type: 'truefalse', statements: { text: string, answer: boolean }[] }

export type FillTask = TaskBase & { type: 'fill', blanks: { text: string, answers: string[] }[] }

export type OpenTask = TaskBase & { type: 'open', answer: string }

export type ProofTask = TaskBase & { type: 'proof' }

export type BankTask = ChoiceTask | TrueFalseTask | FillTask | OpenTask | ProofTask

export type TaskResult = { isCorrect: boolean, at: number }

export function taskPath(topic: string, subtopic: string, file: string) {

  return `${topic}/${subtopic}/${file}`

}

export function localize(value: Localized | undefined, language: string) {

  if (value === undefined) return ''
  if (typeof value === 'string') return value

  return value[language] ?? value.pl ?? value.en ?? Object.values(value)[0] ?? ''

}

function isRecord(value: unknown): value is Record<string, unknown> {

  return typeof value === 'object' && value !== null && !Array.isArray(value)

}

function isLocalized(value: unknown): value is Localized {

  return typeof value === 'string' || (isRecord(value) && Object.values(value).every((item) => typeof item === 'string'))

}

function isStringArray(value: unknown): value is string[] {

  return Array.isArray(value) && value.every((item) => typeof item === 'string')

}

export function parseCatalog(data: unknown): Catalog | null {

  if (!isRecord(data) || typeof data.api !== 'number' || typeof data.rawUserData !== 'string' || !isRecord(data.tree)) return null

  const exams: Record<string, Exam> = {}

  if (isRecord(data.exams)) {

    for (const [id, exam] of Object.entries(data.exams)) {

      if (isRecord(exam) && isLocalized(exam.name)) exams[id] = { name: exam.name, publisher: typeof exam.publisher === 'string' ? exam.publisher : undefined, date: typeof exam.date === 'string' ? exam.date : undefined }

    }
  }

  const topics = Object.entries(data.tree).flatMap(([id, topic]): CatalogTopic[] => {

    if (!isRecord(topic) || !isRecord(topic.subtopics)) return []

    const subtopics = Object.entries(topic.subtopics).flatMap(([subId, subtopic]): CatalogSubtopic[] => {

      if (!isRecord(subtopic) || !isStringArray(subtopic.tasks) || subtopic.tasks.length === 0) return []

      return [{ id: subId, name: isLocalized(subtopic.name) ? subtopic.name : subId, files: subtopic.tasks }]

    })

    return subtopics.length > 0 ? [{ id, name: isLocalized(topic.name) ? topic.name : id, subtopics }] : []

  })

  const daily = Object.fromEntries(Object.entries(isRecord(data.daily) ? data.daily : {}).filter((item): item is [string, string[]] => isStringArray(item[1])))

  return {

    api: data.api,
    compatibleVersions: isStringArray(data.compatibleVersions) ? data.compatibleVersions : [],
    baseUrl: data.rawUserData.replace(/\/+$/, ''),
    exams,
    topics,
    daily,

  }
}

export function parseTask(data: unknown): BankTask | null {

  if (!isRecord(data)) return null

  const { id, type, points, prompt, solution, exam, number, variant } = data

  if (typeof id !== 'string' || typeof prompt !== 'string' || typeof solution !== 'string') return null

  const base: TaskBase = {

    id,
    prompt,
    solution,
    points: typeof points === 'number' && points > 0 ? points : 1,
    exam: typeof exam === 'string' ? exam : undefined,
    number: typeof number === 'string' ? number : undefined,
    variant: typeof variant === 'string' ? variant : undefined,

  }

  if (type === 'choice' && isStringArray(data.options) && typeof data.answer === 'number' && data.options[data.answer] !== undefined) {

    return { ...base, type, options: data.options, answer: data.answer }

  }

  if (type === 'truefalse' && Array.isArray(data.statements) && data.statements.length > 0) {

    const statements = data.statements.filter((item): item is { text: string, answer: boolean } => isRecord(item) && typeof item.text === 'string' && typeof item.answer === 'boolean')

    return statements.length === data.statements.length ? { ...base, type, statements } : null

  }

  if (type === 'fill' && Array.isArray(data.blanks) && data.blanks.length > 0) {

    const blanks = data.blanks.filter((item): item is { text: string, answers: string[] } => isRecord(item) && typeof item.text === 'string' && isStringArray(item.answers) && item.answers.length > 0)

    return blanks.length === data.blanks.length ? { ...base, type, blanks } : null

  }

  if (type === 'open' && typeof data.answer === 'string') return { ...base, type, answer: data.answer }
  if (type === 'proof') return { ...base, type }

  return null

}