import type { SharedValue } from 'react-native-reanimated'
import { useTaskStage } from '@/components/taskStage/taskStageContext'
import { useDragToClose } from './useDragToClose'

export function useCloseGesture(isEnabled?: SharedValue<boolean>) {

  return useDragToClose(useTaskStage().closeDrag, { isEnabled })

}