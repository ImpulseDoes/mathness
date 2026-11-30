import { useState } from 'react'
import { ActivityIndicator, KeyboardAvoidingView, StyleSheet, Text, View } from 'react-native'
import { GestureDetector } from 'react-native-gesture-handler'
import Animated, { useSharedValue } from 'react-native-reanimated'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { ErrorMessage } from '@/components/errorMessage'
import { IconButton } from '@/components/iconButton'
import { useDragToClose, type CloseDrag } from '@/hooks/useDragToClose'
import { useSwap } from '@/hooks/useSwap'
import { topicPaths, useTopic, useTopicName } from '@/hooks/useTaskBank'
import { useStrings } from '@/i18n/useStrings'
import { useAppTheme } from '@/theme/appTheme'
import { TaskSolver } from './taskSolver'

const SIDE_LIMIT = 14

type TaskContentProps = {

  topicId: string
  initialPath: string
  isOpen: boolean
  isKeyboardLocked: boolean
  closeDrag: CloseDrag
  onPathChange: (path: string) => void
  onClose: () => void

}

export function TaskContent({ topicId, initialPath, isOpen, isKeyboardLocked, closeDrag, onPathChange, onClose }: TaskContentProps) {

  const { taskBank: t, common } = useStrings()
  const insets = useSafeAreaInsets()
  const { fg } = useAppTheme()
  const [path, setPath] = useState(initialPath)
  const { topic, tasks, status } = useTopic(topicId, isOpen)
  const getName = useTopicName()
  const isAtTop = useSharedValue(true)
  const headerDrag = useDragToClose(closeDrag, { sideLimit: SIDE_LIMIT })
  const contentDrag = useDragToClose(closeDrag, { isEnabled: isAtTop, sideLimit: SIDE_LIMIT })
  const { swap, style: swapStyle } = useSwap()

  const paths = topic ? topicPaths(topic) : []
  const position = paths.indexOf(path)
  const nextPath = paths.slice(position + 1).find((candidate) => tasks[candidate]) ?? null
  const task = tasks[path]

  function goNext() {

    if (!nextPath) {

      onClose()

      return

    }

    swap(1, () => {

      isAtTop.set(true)
      setPath(nextPath)
      onPathChange(nextPath)

    })
  }

  return (

    <KeyboardAvoidingView behavior="padding" enabled={isOpen && !isKeyboardLocked} style={styles.fill}>

      <GestureDetector gesture={headerDrag}>
        <View collapsable={false} className="flex-row items-center gap-3 px-5 pb-1" style={{ paddingTop: insets.top + 16 }}>

          <IconButton icon="close" label={common.close} onPress={onClose} />

          <Text accessibilityRole="header" numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.5} className="flex-1 text-xl font-semibold text-fg">
            {task ? t.task(String(position + 1)) : ''}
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
  )
}

const styles = StyleSheet.create({

  fill: { flex: 1 },

})