import { createContext, use } from 'react'
import type { ViewInstance } from 'react-native'
import type { SharedValue, WithTimingConfig } from 'react-native-reanimated'

export const NO_TASK = -1

type CloseDrag = {

  x: SharedValue<number>
  y: SharedValue<number>
  isShielded: SharedValue<boolean>
  isOriginReady: SharedValue<boolean>
  prepareClose: () => void
  markClosing: () => void
  collapse: (config: WithTimingConfig) => void
  closeDragged: () => void

}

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