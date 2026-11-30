import { useEffect, useState } from 'react'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { navBarHeight } from '@/components/navBar/navBar'
import { tabs } from '@/components/navBar/tabs'
import { ExpandStageView } from '@/components/overlay/expandStageView'
import { useTabPager } from '@/components/tabPager/tabPagerProvider'
import { useExpandStage } from '@/hooks/useExpandStage'
import { topicPaths, useResults, useSavedTopic } from '@/hooks/useTaskBank'
import { setBankOpen } from '@/stores/overlayStore'
import { TaskContent } from './taskContent'
import { TaskCard } from './taskRow'
import { TopicContent } from './topicContent'
import { TopicCard } from './topicList'

const PREPARE_DELAY_MS = 300

function TopicPreview({ topicId }: { topicId: string }) {

  const { topic } = useSavedTopic(topicId)

  return topic && <TopicCard topic={topic} />

}

function TaskPreview({ topicId, path }: { topicId: string, path: string }) {

  const { topic, tasks } = useSavedTopic(topicId)
  const getResult = useResults()
  const task = tasks[path]

  return topic && task && <TaskCard position={topicPaths(topic).indexOf(path) + 1} task={task} result={getResult(path)} />

}

export function BankStage() {

  const insets = useSafeAreaInsets()
  const { activeIndex } = useTabPager()
  const [isPrepared, setIsPrepared] = useState(false)
  const { root: topicRoot, stage: topicStage } = useExpandStage({ level: 'topic', bottomInset: navBarHeight(insets.bottom), onOpenChange: setBankOpen })
  const { root: taskRoot, stage: taskStage } = useExpandStage({ level: 'task' })
  const isHome = tabs[activeIndex].name === 'home'
  const topicId = topicStage.shown.id
  const { contentId } = taskStage
  const { previewId } = taskStage.shown

  useEffect(() => {

    if (!isHome) return

    const timer = setTimeout(() => setIsPrepared(true), PREPARE_DELAY_MS)

    return () => {

      clearTimeout(timer)
      setIsPrepared(false)

    }

  }, [isHome])

  return (

    <>
      <ExpandStageView
        ref={topicRoot}
        stage={topicStage}
        isPrepared={isPrepared}
        isCovered={taskStage.isOpen}
        preview={topicId && <TopicPreview topicId={topicId} />}
      >
        {topicId && <TopicContent topicId={topicId} isOpen={topicStage.isOpen} closeDrag={topicStage.closeDrag} onClose={topicStage.close} />}
      </ExpandStageView>

      <ExpandStageView
        ref={taskRoot}
        stage={taskStage}
        isPrepared={topicStage.isOpen}
        preview={topicId && previewId && <TaskPreview topicId={topicId} path={previewId} />}
      >
        {topicId && contentId && (

          <TaskContent
            topicId={topicId}
            initialPath={contentId}
            isOpen={taskStage.isOpen}
            isKeyboardLocked={taskStage.isKeyboardLocked}
            closeDrag={taskStage.closeDrag}
            onPathChange={taskStage.retarget}
            onClose={taskStage.close}
          />

        )}
      </ExpandStageView>
    </>
  )
}