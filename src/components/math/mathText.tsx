import { useState, type ReactNode } from 'react'
import { ScrollView, StyleSheet, Text, View, type LayoutChangeEvent, type TextStyle } from 'react-native'
import { parseRichText, type Block, type InlineItem } from '@/lib/latex/richText'
import type { MathNode } from '@/lib/latex/parse'
import { toPlainText } from '@/lib/latex/plainText'
import { useAppTheme } from '@/theme/appTheme'

type Weight = 'regular' | 'semibold' | 'bold'

type Style = {

  color: string
  weight: TextStyle['fontWeight']

}

const WEIGHTS: Record<Weight, TextStyle['fontWeight']> = { regular: '400', semibold: '600', bold: '700' }
const SCRIPT_SCALE = 0.7
const FRACTION_SCALE = 0.86
const MIN_SIZE = 10
const OPEN_CHARS = new Set(['(', '[', '{', ','])

function useHeight() {

  const [height, setHeight] = useState(0)

  return [height, ({ nativeEvent }: LayoutChangeEvent) => setHeight(nativeEvent.layout.height)] as const

}

function shrink(size: number, scale: number) {

  return Math.max(MIN_SIZE, size * scale)

}

function isUnary(nodes: MathNode[], index: number) {

  const previous = nodes[index - 1]

  if (!previous) return true

  return previous.kind === 'text' && (previous.style === 'relation' || previous.style === 'operator' || OPEN_CHARS.has(previous.value))

}

function Glyph({ value, size, style, italic = false, stretch = 1 }: { value: string, size: number, style: Style, italic?: boolean, stretch?: number }) {

  return (

    <Text
      style={{

        fontSize: size,
        lineHeight: size * 1.25,
        color: style.color,
        fontWeight: style.weight,
        fontStyle: italic ? 'italic' : 'normal',
        includeFontPadding: false,
        transform: stretch > 1 ? [{ scaleY: stretch }] : undefined,

      }}
    >
      {value}
    </Text>
  )
}

function Stretchy({ value, height, size, style }: { value: string, height: number, size: number, style: Style }) {

  if (!value) return null

  return <Glyph value={value} size={size} style={style} stretch={Math.max(1, height / (size * 1.2))} />

}

function Delimited({ open, close, body, size, style }: { open: string, close: string, body: MathNode[], size: number, style: Style }) {

  const [height, onLayout] = useHeight()

  return (

    <View style={styles.row}>
      <Stretchy value={open} height={height} size={size} style={style} />
      <View onLayout={onLayout}>
        <MathRow nodes={body} size={size} style={style} />
      </View>
      <Stretchy value={close} height={height} size={size} style={style} />
    </View>
  )
}

function Radical({ body, index, size, style }: { body: MathNode[], index: MathNode[] | null, size: number, style: Style }) {

  const [height, onLayout] = useHeight()
  const stroke = Math.max(1, size * 0.065)
  const stretch = Math.max(1, height / (size * 1.25))

  return (

    <View style={styles.radical}>

      {index && (

        <View style={{ marginRight: -size * 0.3, marginBottom: height * 0.45 }}>
          <MathRow nodes={index} size={shrink(size, 0.55)} style={style} />
        </View>

      )}

      <View style={{ transformOrigin: 'bottom', transform: [{ scaleY: stretch }], marginRight: -size * 0.06 }}>
        <Glyph value="√" size={size} style={style} />
      </View>

      <View onLayout={onLayout} style={{ borderTopWidth: stroke, borderColor: style.color, paddingTop: size * 0.06, paddingHorizontal: size * 0.06 }}>
        <MathRow nodes={body} size={size} style={style} />
      </View>

    </View>
  )
}

function Cases({ rows, size, style }: { rows: MathNode[][][], size: number, style: Style }) {

  const [height, onLayout] = useHeight()

  return (

    <View style={styles.row}>

      <Stretchy value="{" height={height} size={size} style={style} />

      <View onLayout={onLayout} style={{ gap: size * 0.3, paddingLeft: size * 0.2 }}>
        {rows.map((row, rowIndex) => (

          <View key={rowIndex} style={[styles.row, { gap: size * 0.8 }]}>
            {row.map((cell, cellIndex) => <MathRow key={cellIndex} nodes={cell} size={size} style={style} />)}
          </View>

        ))}
      </View>

    </View>
  )
}

function MathNodeView({ node, nodes, position, size, style }: { node: MathNode, nodes: MathNode[], position: number, size: number, style: Style }): ReactNode {

  switch (node.kind) {

    case 'text': {

      const isSpaced = node.style === 'relation' || (node.style === 'operator' && !isUnary(nodes, position))
      const margin = node.style === 'relation' ? size * 0.24 : size * 0.18
      const isListComma = node.value === ',' && node.style === 'upright'

      return (

        <View style={isSpaced ? { marginHorizontal: margin } : isListComma ? { marginRight: size * 0.2 } : undefined}>
          <Glyph value={node.value} size={size} style={style} italic={node.style === 'italic'} />
        </View>
      )
    }

    case 'space':

      return <View style={{ width: size * node.em }} />

    case 'frac': {

      const inner = shrink(size, FRACTION_SCALE)

      return (

        <View style={[styles.fraction, { paddingHorizontal: size * 0.08 }]}>
          <MathRow nodes={node.num} size={inner} style={style} />
          <View style={{ alignSelf: 'stretch', height: Math.max(1, size * 0.065), backgroundColor: node.isStack ? 'transparent' : style.color, marginVertical: size * 0.08 }} />
          <MathRow nodes={node.den} size={inner} style={style} />
        </View>
      )
    }

    case 'sqrt':

      return <Radical body={node.body} index={node.index} size={size} style={style} />

    case 'scripts': {

      const scriptSize = shrink(size, SCRIPT_SCALE)

      return (

        <View style={styles.row}>

          <MathRow nodes={node.base} size={size} style={style} />

          {node.sup && node.sub ? (

            <View style={{ marginLeft: size * 0.04 }}>
              <MathRow nodes={node.sup} size={scriptSize} style={style} />
              <MathRow nodes={node.sub} size={scriptSize} style={style} />
            </View>

          ) : (

            <View style={{ marginLeft: size * 0.04, transform: [{ translateY: node.sup ? -size * 0.42 : size * 0.26 }] }}>
              <MathRow nodes={node.sup ?? node.sub ?? []} size={scriptSize} style={style} />
            </View>

          )}

        </View>
      )
    }

    case 'delim':

      return node.open || node.close
        ? <Delimited open={node.open} close={node.close} body={node.body} size={size} style={style} />
        : <MathRow nodes={node.body} size={size} style={style} />

    case 'cases':

      return <Cases rows={node.rows} size={size} style={style} />

    case 'vector':

      return (

        <View style={{ paddingTop: size * 0.3 }}>

          <View style={{ height: Math.max(1, size * 0.065), backgroundColor: style.color, marginHorizontal: size * 0.04 }} />

          <Text style={[styles.arrowHead, { fontSize: size * 0.6, lineHeight: size * 0.6, top: size * 0.02, color: style.color }]}>›</Text>

          <MathRow nodes={node.body} size={size} style={style} />

        </View>
      )
  }
}

function MathRow({ nodes, size, style }: { nodes: MathNode[], size: number, style: Style }) {

  return (

    <View style={styles.row}>
      {nodes.map((node, position) => <MathNodeView key={position} node={node} nodes={nodes} position={position} size={size} style={style} />)}
    </View>
  )
}

function Inline({ items, size, style, lineHeight, centered = false }: { items: InlineItem[], size: number, style: Style, lineHeight: number, centered?: boolean }) {

  return (

    <View style={[styles.wrap, centered && styles.centered, { rowGap: size * 0.3 }]}>
      {items.map((item, index) => {

        if (item.kind === 'gap') return <View key={index} style={{ width: size * 0.28 }} />
        if (item.kind === 'math') return <MathRow key={index} nodes={item.nodes} size={size} style={style} />

        return (

          <Text key={index} style={{ fontSize: size, lineHeight, color: style.color, fontWeight: style.weight }}>
            {item.text}
          </Text>
        )

      })}
    </View>
  )
}

function BlockView({ block, size, style, lineHeight, centered }: { block: Block, size: number, style: Style, lineHeight: number, centered: boolean }) {

  if (block.kind === 'paragraph') return <Inline items={block.items} size={size} style={style} lineHeight={lineHeight} centered={centered} />

  if (block.kind === 'display') {

    return (

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.display}>
        <MathRow nodes={block.nodes} size={size * 1.08} style={style} />
      </ScrollView>
    )
  }

  const columnCount = Math.max(...block.rows.map((row) => row.length))
  const cellSize = size * 0.9
  const rowHeight = Math.round(cellSize * 2.6)

  return (

    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tableScroll}>
      <View className="grow flex-row overflow-hidden rounded-2xl border border-fg/15">
        {Array.from({ length: columnCount }, (_, columnIndex) => (

          <View key={columnIndex} className={columnIndex === 0 ? 'bg-fg/5' : 'grow border-l border-fg/10'}>
            {block.rows.map((row, rowIndex) => (

              <View
                key={rowIndex}
                className={[

                  'justify-center px-3',
                  columnIndex === 0 ? 'items-start' : 'items-center',
                  rowIndex === 0 ? 'bg-fg/10' : 'border-t border-fg/10',

                ].join(' ')}
                style={{ height: rowHeight, minWidth: rowHeight }}
              >
                <Inline items={row[columnIndex] ?? []} size={cellSize} style={rowIndex === 0 || columnIndex === 0 ? { ...style, weight: '600' } : style} lineHeight={cellSize * 1.3} />
              </View>

            ))}
          </View>

        ))}
      </View>
    </ScrollView>
  )
}

type MathTextProps = {

  text: string
  size?: number
  weight?: Weight
  color?: string
  centered?: boolean

}

export function MathText({ text, size = 18, weight = 'regular', color, centered = false }: MathTextProps) {

  const { fg } = useAppTheme()
  const parsed = parseRichText(text)
  const style = { color: color ?? fg, weight: WEIGHTS[weight] }

  return (

    <View accessible accessibilityLabel={toPlainText(text)} style={{ gap: size * 0.75 }}>
      {parsed.map((block, index) => <BlockView key={index} block={block} size={size} style={style} lineHeight={size * 1.45} centered={centered} />)}
    </View>
  )
}

const styles = StyleSheet.create({

  row: { flexDirection: 'row', alignItems: 'center' },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center' },
  centered: { justifyContent: 'center' },
  fraction: { alignItems: 'center' },
  radical: { flexDirection: 'row', alignItems: 'flex-end' },
  display: { flexGrow: 1, justifyContent: 'center', paddingVertical: 4 },
  tableScroll: { flexGrow: 1 },
  arrowHead: { position: 'absolute', right: -1, includeFontPadding: false },

})