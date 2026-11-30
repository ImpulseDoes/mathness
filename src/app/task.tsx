import { router, useLocalSearchParams } from 'expo-router'
import { ActivityIndicator, KeyboardAvoidingView, StyleSheet, Text, View } from 'react-native'
import { GestureDetector } from 'react-native-gesture-handler'
import Animated, { useSharedValue } from 'react-native-reanimated'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { ErrorMessage } from '@/components/errorMessage'
import { IconButton } from '@/components/iconButton'
import { SlideScreen } from '@/components/overlay/slideScreen'
import { TaskSolver } from '@/components/taskBank/taskSolver'
import { useDragToClose } from '@/hooks/useDragToClose'
import { useOverlay } from '@/hooks/useOverlay'
import { useSwap } from '@/hooks/useSwap'
import { topicPaths, useTopic, useTopicName } from '@/hooks/useTaskBank'
import { useStrings } from '@/i18n/useStrings'
import { useAppTheme } from '@/theme/appTheme'

export default function TaskScreen() {

  const { taskBank: t, common } = useStrings()
  const insets = useSafeAreaInsets()
  const { fg } = useAppTheme()
  const { topic: topicId, path } = useLocalSearchParams<{ topic: string, path: string }>()
  const { topic, tasks, status } = useTopic(topicId)
  const getName = useTopicName()
  const overlay = useOverlay({ fallback: '/' })
  const isAtTop = useSharedValue(true)
  const headerDrag = useDragToClose(overlay)
  const contentDrag = useDragToClose(overlay, isAtTop)
  const { swap, style: swapStyle } = useSwap()

  const paths = topic ? topicPaths(topic) : []
  const position = paths.indexOf(path)
  const nextPath = paths.slice(position + 1).find((candidate) => tasks[candidate]) ?? null
  const task = tasks[path]

  function goNext() {

    if (!nextPath) {

      overlay.close()

      return

    }

    swap(1, () => {

      isAtTop.set(true)
      router.setParams({ path: nextPath })

    })
  }

  return (

    <SlideScreen overlay={overlay}>
      <KeyboardAvoidingView behavior="padding" style={styles.fill}>

        <GestureDetector gesture={headerDrag}>
          <View collapsable={false} className="flex-row items-center gap-3 px-5 pb-1" style={{ paddingTop: insets.top + 16 }}>

            <IconButton icon="close" label={common.close} onPress={() => overlay.close()} />

            <Text accessibilityRole="header" numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.5} className="flex-1 text-xl font-semibold text-fg">
              {task ? t.task(task.number ?? String(position + 1)) : ''}
              {topic && <Text className="text-fg/75">{` | ${getName(topic)}`}</Text>}
            </Text>

          </View>
        </GestureDetector>

        <GestureDetector gesture={contentDrag}>
          <Animated.View style={[styles.fill, swapStyle]}>
            {task ? (

              <TaskSolver
                key={path}
                task={task}
                topicId={topicId}
                path={path}
                isAtTop={isAtTop}
                hasNext={nextPath !== null}
                onNext={goNext}
              />

            ) : status === 'error' ? (

              <View className="flex-1 justify-center px-5">
                <ErrorMessage>{t.topicError}</ErrorMessage>
              </View>

            ) : (

              <View accessibilityLabel={common.loading} className="flex-1 items-center justify-center">
                <ActivityIndicator color={fg} />
              </View>

            )}
          </Animated.View>
        </GestureDetector>

      </KeyboardAvoidingView>
    </SlideScreen>
  )
}

const styles = StyleSheet.create({

  fill: { flex: 1 },

})