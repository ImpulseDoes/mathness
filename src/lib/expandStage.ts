import type { ViewInstance } from 'react-native'
import { makeMutable } from 'react-native-reanimated'

export type ExpandLevel = 'topic' | 'task'

type ExpandController = {

  prepare: (id: string) => void
  open: (id: string) => void

}

export const coveredIds = { topic: makeMutable(''), task: makeMutable('') }

const tiles = { topic: new Map<string, ViewInstance>(), task: new Map<string, ViewInstance>() }
const tileWidths = { topic: 0, task: 0 }
const controllers: Partial<Record<ExpandLevel, ExpandController>> = {}

export function registerExpandTile(level: ExpandLevel, id: string, tile: ViewInstance) {

  tiles[level].set(id, tile)

  return () => {

    if (tiles[level].get(id) === tile) tiles[level].delete(id)

  }

}

export function getTileRect(level: ExpandLevel, id: string) {

  return tiles[level].get(id)?.getBoundingClientRect()

}

export function getTileWidth(level: ExpandLevel) {

  return tileWidths[level]

}

export function setTileWidth(level: ExpandLevel, width: number) {

  tileWidths[level] = width

}

export function setExpandController(level: ExpandLevel, controller: ExpandController) {

  controllers[level] = controller

  return () => {

    if (controllers[level] === controller) delete controllers[level]

  }

}

export function prepareExpanded(level: ExpandLevel, id: string) {

  controllers[level]?.prepare(id)

}

export function openExpanded(level: ExpandLevel, id: string) {

  controllers[level]?.open(id)

}