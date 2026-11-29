import type { ComponentRef } from 'react'
import type { View } from 'react-native'
import { makeMutable } from 'react-native-reanimated'

export type TileView = ComponentRef<typeof View>

export type StageRect = {

  x: number
  y: number
  width: number
  height: number
  isRound: boolean

}

export const NEW_NOTE_TILE = 'new'
export const COVERED_AT = 0.12

export const noteStage = {

  origin: makeMutable<StageRect | null>(null),
  hiddenId: makeMutable(''),
  progress: makeMutable(0),

}

const tiles = new Map<string, TileView>()
let isBackdropReady = false

export function hasBackdrop() {

  return isBackdropReady

}

export function setBackdropReady(isReady: boolean) {

  isBackdropReady = isReady

}

export function getBackdropOpacity(progress: number) {

  'worklet'

  return Math.min(1, Math.max(0, (progress - 0.1) / 0.6))

}

export function registerTile(id: string, view: TileView | null) {

  if (view) tiles.set(id, view)
  else if (tiles.get(id)) tiles.delete(id)

}

export function measureTile(id: string) {

  return new Promise<StageRect | null>((resolve) => {

    const view = tiles.get(id)

    if (!view) {

      resolve(null)

      return

    }

    view.measureInWindow((x, y, width, height) => resolve(width > 0 && height > 0 ? { x, y, width, height, isRound: id === NEW_NOTE_TILE } : null))

  })

}

export async function moveStageOrigin(id: string) {

  noteStage.origin.set(await measureTile(id))
  noteStage.hiddenId.set(id)

}