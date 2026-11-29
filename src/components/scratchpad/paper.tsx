import { useEffect, useRef, useState } from 'react'
import { Pressable, ScrollView, StyleSheet, Text, View, type GestureResponderEvent, type ScrollViewInstance } from 'react-native'
import Animated, { LayoutAnimationConfig } from 'react-native-reanimated'
import { useStrings } from '@/i18n/useStrings'
import { tapHaptic } from '@/lib/haptics'
import { getText, NEW_LINE, type Editor } from '@/lib/scratchpad/editor'
import { findCaret, layoutTokens } from '@/lib/scratchpad/layout'
import { appear, disappear } from '@/lib/motion'
import { useAppTheme } from '@/theme/appTheme'
import { CARET_WIDTH, FluidCaret } from './fluidCaret'
import { Glyph } from './glyph'

const TARGET_CELL_WIDTH = 17
const GLYPH_SIZE = 26
const ROW_HEIGHT = 42
const PADDING_X = 22
const PADDING_TOP = 6
const PADDING_BOTTOM = 16
const PLACEHOLDER_GAP = 10

type PaperProps = {

  editor: Editor
  onPlaceCaret: (caret: number) => void

}

export function Paper({ editor, onPlaceCaret }: PaperProps) {

  const t = useStrings().scratchpad
  const { palette, isDark } = useAppTheme()
  const scrollView = useRef<ScrollViewInstance>(null)
  const scrollTop = useRef(0)
  const [{ width, height }, setSize] = useState({ width: 0, height: 0 })
  const columns = Math.max(1, Math.floor((width - PADDING_X * 2) / TARGET_CELL_WIDTH))
  const cellWidth = (width - PADDING_X * 2) / columns
  const { cells, rowCount } = layoutTokens(editor.tokens, columns)
  const caretCell = cells[editor.caret]
  const caretRow = caretCell.row
  const contentHeight = Math.max(height, PADDING_TOP + (rowCount + 1) * ROW_HEIGHT + PADDING_BOTTOM)
  const text = getText(editor)

  useEffect(() => {

    if (height === 0) return

    const top = caretRow * ROW_HEIGHT
    const bottom = PADDING_TOP + top + ROW_HEIGHT + PADDING_BOTTOM

    if (top < scrollTop.current) scrollView.current?.scrollTo({ y: top })
    else if (bottom > scrollTop.current + height) scrollView.current?.scrollTo({ y: bottom - height })

  }, [caretRow, height])

  function placeCaret({ nativeEvent: { locationX, locationY } }: GestureResponderEvent) {

    const row = Math.max(0, Math.floor((locationY - PADDING_TOP) / ROW_HEIGHT))

    tapHaptic()
    onPlaceCaret(findCaret(cells, row, (locationX - PADDING_X) / cellWidth))

  }

  return (

    <View
      className="min-h-24 flex-1 overflow-hidden rounded-[28px] border border-fg/15"
      style={{ backgroundColor: isDark ? palette.dark.stops[1] : palette.light.stops[0] }}
    >
      <ScrollView
        ref={scrollView}
        showsVerticalScrollIndicator={false}
        scrollEventThrottle={16}
        onLayout={({ nativeEvent: { layout } }) => setSize({ width: layout.width, height: layout.height })}
        onScroll={({ nativeEvent: { contentOffset } }) => {

          scrollTop.current = contentOffset.y

        }}
      >
        {width > 0 && (

          <View style={{ height: contentHeight }}>

            <View
              pointerEvents="none"
              accessibilityElementsHidden
              importantForAccessibility="no-hide-descendants"
              style={styles.content}
            >

              {editor.tokens.length === 0 && (

                <Animated.View entering={appear} exiting={disappear} style={styles.placeholder}>
                  <Text className="text-lg text-fg/70" style={{ lineHeight: GLYPH_SIZE }}>{t.placeholder}</Text>
                </Animated.View>

              )}

              <LayoutAnimationConfig skipEntering>
                {editor.tokens.map((token, index) => token.text !== NEW_LINE && (

                  <Glyph key={token.id} token={token} position={cells[index]} cellWidth={cellWidth} size={GLYPH_SIZE} rowHeight={ROW_HEIGHT} />

                ))}
              </LayoutAnimationConfig>

              <FluidCaret
                x={caretCell.column * cellWidth - CARET_WIDTH / 2}
                y={(caretRow + 1) * ROW_HEIGHT - GLYPH_SIZE}
                size={GLYPH_SIZE}
                isRaised={editor.isRaised}
              />

            </View>

            <Pressable
              accessibilityLabel={text ? t.content(text) : t.empty}
              accessibilityLiveRegion="polite"
              onPress={placeCaret}
              style={StyleSheet.absoluteFill}
            />

          </View>

        )}
      </ScrollView>
    </View>
  )
}

const styles = StyleSheet.create({

  content: { position: 'absolute', top: PADDING_TOP, right: PADDING_X, bottom: 0, left: PADDING_X },
  placeholder: { position: 'absolute', left: PLACEHOLDER_GAP, top: ROW_HEIGHT - GLYPH_SIZE },

})