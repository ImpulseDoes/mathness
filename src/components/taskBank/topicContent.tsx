import { StyleSheet, Text, View } from 'react-native'
import { GestureDetector } from 'react-native-gesture-handler'
import Animated, { useAnimatedScrollHandler, useSharedValue } from 'react-native-reanimated'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { ErrorMessage } from '@/components/errorMessage'
import { IconButton } from '@/components/iconButton'
import { PressableScale } from '@/components/pressableScale'
import { useDragToClose, type CloseDrag } from '@/hooks/useDragToClose'
import { topicPaths, useResults, useTopic, useTopicName } from '@/hooks/useTaskBank'
import { useStrings } from '@/i18n/useStrings'
import { localize, taskPath } from '@/lib/taskBank/types'
import { useSettingsStore } from '@/stores/settingsStore'
import { BankTopicBadge } from './bankTopicBadge'
import { TaskRow } from './taskRow'

const FIRST_ROWS = 9
const SIDE_LIMIT = 14

type TopicContentProps = {

  topicId: string
  isOpen: boolean
  closeDrag: CloseDrag
  onClose: () => void

}

export function TopicContent({ topicId, isOpen, closeDrag, onClose }: TopicContentProps) {

  const { taskBank: t, common } = useStrings()
  const insets = useSafeAreaInsets()
  const language = useSettingsStore((state) => state.language)
  const { topic, tasks, status, retry } = useTopic(topicId, isOpen)
  const getName = useTopicName()
  const getResult = useResults()
  const isAtTop = useSharedValue(true)
  const closeGesture = useDragToClose(closeDrag, { isEnabled: isAtTop, sideLimit: SIDE_LIMIT })

  const trackTop = useAnimatedScrollHandler(({ contentOffset }) => {

    isAtTop.set(contentOffset.y <= 0)

  })

  const paths = topic ? topicPaths(topic) : []
  const solved = paths.filter((path) => getResult(path)).length
  const name = topic ? getName(topic) : ''
  const shownPaths = new Set(isOpen ? paths : paths.slice(0, FIRST_ROWS))

  const sections = (topic?.subtopics ?? [])
    .map((subtopic) => ({ ...subtopic, paths: subtopic.files.map((file) => taskPath(topicId, subtopic.id, file)).filter((path) => shownPaths.has(path)) }))
    .filter((section) => section.paths.length > 0)

  return (

    <GestureDetector gesture={closeGesture}>
      <View collapsable={false} style={styles.fill}>
        <Animated.ScrollView
          onScroll={trackTop}
          contentContainerStyle={{ paddingHorizontal: 24, paddingTop: insets.top + 20, paddingBottom: insets.bottom + 48 }}
        >

          <View className="flex-row items-center justify-between gap-4">
            {topic ? <BankTopicBadge topicId={topic.id} name={name} size={52} /> : <View />}
            <IconButton icon="close" label={common.close} onPress={onClose} />
          </View>

          <Text accessibilityRole="header" className="mt-5 text-[28px] font-bold leading-9 text-fg">{name}</Text>

          {topic && (

            <Text className="mt-1 text-base text-fg/75">
              {solved > 0 ? t.solvedCount(solved, paths.length) : t.taskCount(paths.length)}
            </Text>

          )}

          {status === 'error' && (

            <View className="mt-6 gap-3">

              <ErrorMessage>{t.topicError}</ErrorMessage>

              <PressableScale accessibilityLabel={t.retry} onPress={retry} className="h-12 items-center justify-center self-start rounded-full bg-fg/10 px-6">
                <Text className="text-base font-semibold text-fg">{t.retry}</Text>
              </PressableScale>

            </View>

          )}

          <View className="mt-8 gap-10">
            {sections.map((section) => (

              <View key={section.id} className="gap-3">

                <View className="px-1">
                  <Text accessibilityRole="header" className="text-lg font-semibold leading-6 text-fg">{localize(section.name, language)}</Text>
                  <Text className="text-sm text-fg/75">{t.taskCount(section.files.length)}</Text>
                </View>

                <View className="gap-2">
                  {section.paths.map((path) => (

                    <TaskRow key={path} path={path} position={paths.indexOf(path) + 1} task={tasks[path]} result={getResult(path)} />

                  ))}
                </View>
              </View>
            ))}
          </View>
        </Animated.ScrollView>
      </View>
    </GestureDetector>
  )
}

const styles = StyleSheet.create({

  fill: { flex: 1 },

})