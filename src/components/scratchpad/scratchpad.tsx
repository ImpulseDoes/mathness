import { useState } from 'react'
import { ScrollView, Text, useWindowDimensions, View } from 'react-native'
import Animated, { FadeInDown, FadeOut } from 'react-native-reanimated'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { HintSheet } from '@/components/challenge/hintSheet'
import { Icon, type IconName } from '@/components/icon'
import { IconButton } from '@/components/iconButton'
import { MathText } from '@/components/math/mathText'
import { PressableScale } from '@/components/pressableScale'
import { useStrings } from '@/i18n/useStrings'
import type { Problem } from '@/lib/challenge/problems'
import { keyHaptic } from '@/lib/haptics'
import { calculateLine } from '@/lib/scratchpad/calculate'
import { clearTokens, deleteToken, emptyEditor, getLine, insertTokens, moveCaret, NEW_LINE, placeCaret, togglePower } from '@/lib/scratchpad/editor'
import { useNotesStore } from '@/stores/notesStore'
import { useAppTheme } from '@/theme/appTheme'
import { KEY_GAP, KEY_HEIGHT, KeyButton } from './keyButton'
import { BACKSPACE_KEY, ENTER_KEY, PAGE_KEY, POWER_KEY, type KeyPage } from './keys'
import { MathKeyboard } from './mathKeyboard'
import { Paper } from './paper'

const TASK_HEIGHT = 0.2

type ToolKeyProps = {

  id: 'left' | 'right' | 'undo' | 'clear'
  icon: IconName
  repeats?: boolean
  onPress: (id: string) => void

}

function ToolKey({ id, icon, repeats, onPress }: ToolKeyProps) {

  const t = useStrings().scratchpad
  const { fg } = useAppTheme()

  return (

    <View style={{ width: KEY_HEIGHT, height: KEY_HEIGHT }}>
      <KeyButton id={id} label={t[id]} repeats={repeats} onPress={onPress}>
        <Icon name={icon} size={22} color={fg} />
      </KeyButton>
    </View>
  )
}

type ScratchpadProps = {

  noteKey: string
  problem: Problem
  onClose: () => void

}

export function Scratchpad({ noteKey, problem, onClose }: ScratchpadProps) {

  const { scratchpad: t, challenges } = useStrings()
  const insets = useSafeAreaInsets()
  const { height } = useWindowDimensions()
  const editor = useNotesStore((state) => state.notes[noteKey]) ?? emptyEditor
  const update = useNotesStore((state) => state.update)
  const undo = useNotesStore((state) => state.undo)
  const [page, setPage] = useState<KeyPage>('numbers')
  const [showsHints, setShowsHints] = useState(false)
  const line = getLine(editor)
  const result = calculateLine(line.tokens, t.decimal)

  function pressKey(key: string) {

    keyHaptic()

    if (key === PAGE_KEY) setPage((current) => (current === 'numbers' ? 'symbols' : 'numbers'))
    else if (key === BACKSPACE_KEY) update(noteKey, deleteToken)
    else if (key === POWER_KEY) update(noteKey, togglePower)
    else update(noteKey, (current) => insertTokens(current, [key === ENTER_KEY ? NEW_LINE : key]))

  }

  function pressTool(tool: string) {

    keyHaptic()

    if (tool === 'undo') undo(noteKey)
    else if (tool === 'clear') update(noteKey, clearTokens)
    else update(noteKey, (current) => moveCaret(current, tool === 'left' ? -1 : 1))

  }

  function insertResult() {

    if (result) update(noteKey, (current) => insertTokens({ ...placeCaret(current, line.end), isRaised: false }, result.tokens))

  }

  return (

    <View className="flex-1">

      <View
        collapsable={false}
        className="flex-1 gap-3 px-4"
        importantForAccessibility={showsHints ? 'no-hide-descendants' : 'auto'}
        style={{ paddingTop: insets.top + 12, paddingBottom: insets.bottom + 12 }}
      >

        <View className="flex-row items-center gap-2 pl-2">
          <Text accessibilityRole="header" className="flex-1 text-[22px] font-bold text-fg">{t.task}</Text>
          <IconButton icon="bulb" label={challenges.showHints} onPress={() => setShowsHints(true)} />
          <IconButton icon="shrink" label={t.close} onPress={onClose} />
        </View>

        <ScrollView showsVerticalScrollIndicator={false} style={{ flexGrow: 0, flexShrink: 1, maxHeight: height * TASK_HEIGHT }}>
          <View className="gap-2 px-2">
            {problem.isMath ? <MathText text={problem.question} size={16} /> : <Text className="text-base leading-6 text-fg">{problem.question}</Text>}
            {problem.formula && <Text className="text-xl font-semibold leading-8 text-fg">{problem.formula}</Text>}
          </View>
        </ScrollView>

        <Paper editor={editor} onPlaceCaret={(caret) => update(noteKey, (current) => placeCaret(current, caret))} />

        <View className="flex-row items-center" style={{ gap: KEY_GAP }}>

          <ToolKey id="left" icon="chevronLeft" repeats onPress={pressTool} />
          <ToolKey id="right" icon="chevronRight" repeats onPress={pressTool} />

          <View className="flex-1 items-center">
            {result && (

              <Animated.View entering={FadeInDown.duration(180)} exiting={FadeOut.duration(120)}>
                <PressableScale
                  accessibilityLabel={t.insertResult(result.label)}
                  onPress={insertResult}
                  className="h-12 justify-center rounded-full bg-fg px-5"
                >
                  <Text numberOfLines={1} adjustsFontSizeToFit className="text-lg font-bold text-bg">{result.label}</Text>
                </PressableScale>
              </Animated.View>

            )}
          </View>

          <ToolKey id="undo" icon="undo" onPress={pressTool} />
          <ToolKey id="clear" icon="trash" onPress={pressTool} />

        </View>

        <MathKeyboard page={page} isPower={editor.isRaised} onKey={pressKey} />

      </View>

      {showsHints && <HintSheet hints={problem.hints} onClose={() => setShowsHints(false)} />}

    </View>
  )
}