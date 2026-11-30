import { useLocalSearchParams } from 'expo-router'
import { StyleSheet, Text, View } from 'react-native'
import { GestureDetector } from 'react-native-gesture-handler'
import Animated, { useAnimatedScrollHandler, useSharedValue } from 'react-native-reanimated'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { ErrorMessage } from '@/components/errorMessage'
import { IconButton } from '@/components/iconButton'
import { SlideScreen } from '@/components/overlay/slideScreen'
import { PressableScale } from '@/components/pressableScale'
import { BankTopicBadge } from '@/components/taskBank/bankTopicBadge'
import { TaskRow } from '@/components/taskBank/taskRow'
import { useDragToClose } from '@/hooks/useDragToClose'
import { useOverlay } from '@/hooks/useOverlay'
import { topicPaths, useResults, useTopic, useTopicName } from '@/hooks/useTaskBank'
import { useStrings } from '@/i18n/useStrings'
import { enterFromBelow } from '@/lib/motion'
import { localize, taskPath } from '@/lib/taskBank/types'
import { useSettingsStore } from '@/stores/settingsStore'

export default function TopicScreen() {

  const { taskBank: t, common } = useStrings()
  const insets = useSafeAreaInsets()
  const language = useSettingsStore((state) => state.language)
  const { id } = useLocalSearchParams<{ id: string }>()
  const { topic, tasks, status, retry } = useTopic(id)
  const getName = useTopicName()
  const getResult = useResults()
  const overlay = useOverlay({ fallback: '/' })
  const isAtTop = useSharedValue(true)
  const closeGesture = useDragToClose(overlay, isAtTop)

  const trackTop = useAnimatedScrollHandler(({ contentOffset }) => {

    isAtTop.set(contentOffset.y <= 0)

  })

  const paths = topic ? topicPaths(topic) : []
  const solved = paths.filter((path) => getResult(path)).length
  const name = topic ? getName(topic) : ''

  return (

    <SlideScreen overlay={overlay}>
      <GestureDetector gesture={closeGesture}>
        <View collapsable={false} style={styles.fill}>
          <Animated.ScrollView
            onScroll={trackTop}
            contentContainerStyle={{ paddingHorizontal: 24, paddingTop: insets.top + 20, paddingBottom: insets.bottom + 48 }}
          >

            <View className="flex-row items-center justify-between gap-4">
              {topic ? <BankTopicBadge topicId={topic.id} name={name} size={52} /> : <View />}
              <IconButton icon="close" label={common.close} onPress={() => overlay.close()} />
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
              {topic?.subtopics.map((subtopic, sectionIndex) => (

                <Animated.View key={subtopic.id} entering={enterFromBelow(Math.min(sectionIndex, 5))}>
                  <View className="gap-3">

                    <View className="px-1">
                      <Text accessibilityRole="header" className="text-lg font-semibold leading-6 text-fg">{localize(subtopic.name, language)}</Text>
                      <Text className="text-sm text-fg/75">{t.taskCount(subtopic.files.length)}</Text>
                    </View>

                    <View className="gap-2">
                      {subtopic.files.map((file) => {

                        const path = taskPath(topic.id, subtopic.id, file)

                        return <TaskRow key={file} topicId={topic.id} path={path} position={paths.indexOf(path) + 1} task={tasks[path]} result={getResult(path)} />

                      })}
                    </View>
                  </View>
                </Animated.View>
              ))}
            </View>
          </Animated.ScrollView>
        </View>
      </GestureDetector>
    </SlideScreen>
  )
}

const styles = StyleSheet.create({

  fill: { flex: 1 },

})