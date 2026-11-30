import { createContext, use } from 'react'
import type { ViewInstance } from 'react-native'
import type { SharedValue } from 'react-native-reanimated'
import type { CloseDrag } from '@/hooks/useDragToClose'

export const NO_TASK = -1

type TaskStage = {

  coveredSlot: SharedValue<number>
  closeDrag: CloseDrag
  registerTile: (slot: number, tile: ViewInstance | null) => void
  setTileWidth: (width: number) => void
  prepare: (slot: number) => void
  open: (slot: number) => void

}

export const TaskStageContext = createContext<TaskStage | null>(null)

export function useTaskStage() {

  const stage = use(TaskStageContext)

  if (!stage) throw new Error('useTaskStage must be used inside TaskStageProvider')

  return stage

}