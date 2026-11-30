import { useEffect } from 'react'
import { AppState } from 'react-native'
import { useStrings } from '@/i18n/useStrings'
import { localize, taskPath, type CatalogTopic } from '@/lib/taskBank/types'
import { useSessionStore } from '@/stores/sessionStore'
import { useSettingsStore } from '@/stores/settingsStore'
import { resultKey, useTaskBankStore } from '@/stores/taskBankStore'
import { isTopicId, topicIds } from '@/theme/topics'

export function topicPaths(topic: CatalogTopic) {

  return topic.subtopics.flatMap((subtopic) => subtopic.files.map((file) => taskPath(topic.id, subtopic.id, file)))

}

function topicOrder(id: string) {

  const index = topicIds.indexOf(id as never)

  return index === -1 ? topicIds.length : index

}

export function useTaskBank() {

  const catalog = useTaskBankStore((state) => state.catalog)
  const status = useTaskBankStore((state) => state.status)
  const refresh = useTaskBankStore((state) => state.refresh)

  useEffect(() => {

    refresh()

    const subscription = AppState.addEventListener('change', (state) => {

      if (state === 'active') refresh()

    })

    return () => subscription.remove()

  }, [refresh])

  const topics = [...(catalog?.topics ?? [])].sort((a, b) => topicOrder(a.id) - topicOrder(b.id) || a.id.localeCompare(b.id))

  return { catalog, topics, status, retry: () => refresh(true) }

}

export function useTopicName() {

  const { topics } = useStrings()
  const language = useSettingsStore((state) => state.language)

  return (topic: CatalogTopic) => (isTopicId(topic.id) ? topics[topic.id] : localize(topic.name, language))

}

export function useResults() {

  const accountId = useSessionStore((state) => state.activeAccountId) ?? -1
  const results = useTaskBankStore((state) => state.results)

  return (path: string) => results[resultKey(accountId, path)]

}

export function useSavedTopic(topicId: string) {

  const topic = useTaskBankStore((state) => state.catalog?.topics.find((item) => item.id === topicId))
  const tasks = useTaskBankStore((state) => state.tasks)

  return { topic, tasks }

}

export function useTopic(topicId: string, canLoad: boolean) {

  const { topic, tasks } = useSavedTopic(topicId)
  const status = useTaskBankStore((state) => state.topicStatus[topicId]) ?? 'idle'
  const loadTopic = useTaskBankStore((state) => state.loadTopic)

  useEffect(() => {

    if (topic && canLoad) loadTopic(topicId)

  }, [topicId, topic, canLoad, loadTopic])

  return { topic, tasks, status, retry: () => loadTopic(topicId, true) }

}