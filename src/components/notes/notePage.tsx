import { Image } from 'expo-image'
import { useState } from 'react'
import { Pressable, StyleSheet, Text, TextInput, useWindowDimensions, View } from 'react-native'
import Animated, { LayoutAnimationConfig, useAnimatedReaction, useAnimatedScrollHandler, useAnimatedStyle, useSharedValue, type SharedValue } from 'react-native-reanimated'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { ErrorMessage } from '@/components/errorMessage'
import { Icon, type IconName } from '@/components/icon'
import { PressableScale } from '@/components/pressableScale'
import { useStrings } from '@/i18n/useStrings'
import { tapHaptic } from '@/lib/haptics'
import { appear, disappear } from '@/lib/motion'
import { deletePhoto, photoUri, savePhoto } from '@/lib/photos'
import { createId, hasContent, useNotebookStore, type Note } from '@/stores/notebookStore'
import { useAppTheme } from '@/theme/appTheme'
import { noteFonts } from '@/theme/fonts'
import { NOTE_INK, noteColorIds, noteColors } from '@/theme/noteColors'

export const PAGE_GAP = 16

const SWATCH_SIZE = 36
const PEEK_SPACE = 96
const SHEET_ALPHA = 'd9'
const SHEET_HEIGHT = 0.75
const INK_MUTED = 'rgba(28, 20, 9, 0.55)'
const INK_SOFT = 'rgba(28, 20, 9, 0.08)'

type ToolButtonProps = {

  icon: IconName
  label: string
  onPress: () => void

}

function ToolButton({ icon, label, onPress }: ToolButtonProps) {

  const { fg } = useAppTheme()

  return (

    <PressableScale onPress={onPress} className="h-12 flex-row items-center gap-2 rounded-full border border-fg/15 bg-bg/55 px-4">
      <Icon name={icon} size={20} color={fg} />
      <Text className="text-base font-semibold text-fg">{label}</Text>
    </PressableScale>
  )
}

type NotePageProps = {

  noteId: string
  draft: Note
  showsOptions: boolean
  index: number
  width: number
  position: SharedValue<number>
  activeIndex: SharedValue<number>
  isAtTop: SharedValue<boolean>
  hasPeeks: boolean
  onDraftChange: (note: Note) => void

}

export function NotePage({ noteId, draft, showsOptions, index, width, position, activeIndex, isAtTop, hasPeeks, onDraftChange }: NotePageProps) {

  const t = useStrings().notes
  const insets = useSafeAreaInsets()
  const { height: windowHeight } = useWindowDimensions()
  const { fg } = useAppTheme()
  const stored = useNotebookStore((state) => state.notes.find((saved) => saved.id === noteId))
  const { save, remove } = useNotebookStore.getState()
  const [photoStatus, setPhotoStatus] = useState<'idle' | 'picking' | 'error'>('idle')
  const scrollY = useSharedValue(0)
  const note = stored ?? draft
  const paper = noteColors[note.color]

  const onScroll = useAnimatedScrollHandler((event) => {

    scrollY.set(event.contentOffset.y)

    if (activeIndex.get() === index) isAtTop.set(event.contentOffset.y <= 0)

  })

  useAnimatedReaction(

    () => activeIndex.get() === index,

    (isActive, wasActive) => {

      if (isActive && !wasActive) isAtTop.set(scrollY.get() <= 0)

    },

  )

  const pageStyle = useAnimatedStyle(() => ({ transform: [{ translateX: (index - position.get()) * (width + PAGE_GAP) }] }))

  function update(change: Partial<Note>) {

    const next = { ...note, ...change }

    onDraftChange(next)

    if (hasContent(next)) save(next)
    else if (stored) remove(next.id)

  }

  function updateItem(itemId: string, change: { text?: string, isDone?: boolean }) {

    update({ items: (note.items ?? []).map((item) => (item.id === itemId ? { ...item, ...change } : item)) })

  }

  function toggleChecklist() {

    if (note.items) {

      update({ items: null, body: [note.body, ...note.items.map((item) => item.text)].filter((line) => line.trim() !== '').join('\n') })

      return

    }

    const lines = note.body.split('\n').filter((line) => line.trim() !== '')

    update({ body: '', items: (lines.length > 0 ? lines : ['']).map((text) => ({ id: createId(), text, isDone: false })) })

  }

  async function addPhoto() {

    setPhotoStatus('picking')

    try {

      const { launchImageLibraryAsync } = await import('expo-image-picker')
      const result = await launchImageLibraryAsync({ mediaTypes: 'images', allowsEditing: true, quality: 0.8 })

      if (!result.canceled) {

        const photo = await savePhoto(result.assets[0].uri, 'note')

        if (note.photo) deletePhoto(note.photo)

        update({ photo })

      }

      setPhotoStatus('idle')

    } catch {

      setPhotoStatus('error')

    }

  }

  function removePhoto() {

    if (note.photo) deletePhoto(note.photo)

    update({ photo: null })

  }

  return (

    <Animated.View style={[StyleSheet.absoluteFill, pageStyle]}>
      <LayoutAnimationConfig skipEntering>
        <Animated.ScrollView
          onScroll={onScroll}
          scrollEventThrottle={16}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 8, paddingBottom: insets.bottom + 40 + (hasPeeks ? PEEK_SPACE : 0) }}
        >

          <View style={[styles.sheet, { backgroundColor: `${paper}${SHEET_ALPHA}`, minHeight: windowHeight * SHEET_HEIGHT }]}>

            <TextInput
              value={note.title}
              onChangeText={(title) => update({ title })}
              placeholder={t.titlePlaceholder}
              placeholderTextColor={INK_MUTED}
              accessibilityLabel={t.titlePlaceholder}
              multiline
              maxLength={120}
              className="text-[34px] leading-[40px]"
              style={{ fontFamily: noteFonts.semibold, color: NOTE_INK, padding: 0 }}
            />

            {note.photo && (

              <Animated.View entering={appear} exiting={disappear}>
                <Image source={photoUri(note.photo)} contentFit="cover" style={styles.photo} accessibilityIgnoresInvertColors />
                <Pressable accessibilityRole="button" accessibilityLabel={t.removePhoto} onPress={removePhoto} hitSlop={6} style={styles.photoRemove}>
                  <Icon name="close" size={18} color={NOTE_INK} />
                </Pressable>
              </Animated.View>

            )}

            {note.items
              ? (

                  <View className="gap-2">

                    {note.items.map((item) => (

                      <Animated.View key={item.id} entering={appear} exiting={disappear}>
                        <View className="min-h-12 flex-row items-center gap-2.5 rounded-3xl px-3" style={{ backgroundColor: INK_SOFT }}>

                          <Pressable
                            accessibilityRole="checkbox"
                            accessibilityLabel={item.text || t.itemPlaceholder}
                            accessibilityState={{ checked: item.isDone }}
                            hitSlop={10}
                            onPress={() => {

                              tapHaptic()
                              updateItem(item.id, { isDone: !item.isDone })

                            }}
                            style={[styles.check, item.isDone && { backgroundColor: NOTE_INK }]}
                          >
                            {item.isDone && <Icon name="check" size={14} color={paper} />}
                          </Pressable>

                          <TextInput
                            value={item.text}
                            onChangeText={(text) => updateItem(item.id, { text })}
                            placeholder={t.itemPlaceholder}
                            placeholderTextColor={INK_MUTED}
                            accessibilityLabel={t.itemPlaceholder}
                            multiline
                            className="flex-1 py-3 text-base"
                            style={{ fontFamily: noteFonts.regular, color: NOTE_INK, opacity: item.isDone ? 0.6 : 1, textDecorationLine: item.isDone ? 'line-through' : 'none' }}
                          />

                          <Pressable
                            accessibilityRole="button"
                            accessibilityLabel={t.removeItem}
                            hitSlop={10}
                            onPress={() => update({ items: (note.items ?? []).filter(({ id: itemId }) => itemId !== item.id) })}
                            style={styles.itemRemove}
                          >
                            <Icon name="close" size={16} color={NOTE_INK} />
                          </Pressable>

                        </View>
                      </Animated.View>

                    ))}

                    <Pressable
                      accessibilityRole="button"
                      onPress={() => update({ items: [...(note.items ?? []), { id: createId(), text: '', isDone: false }] })}
                      className="h-12 flex-row items-center gap-2.5 px-3"
                    >
                      <Icon name="add" size={22} color={NOTE_INK} />
                      <Text className="text-base" style={{ fontFamily: noteFonts.semibold, color: NOTE_INK }}>{t.addItem}</Text>
                    </Pressable>

                  </View>

                )
              : (

                  <TextInput
                    value={note.body}
                    onChangeText={(body) => update({ body })}
                    placeholder={t.bodyPlaceholder}
                    placeholderTextColor={INK_MUTED}
                    accessibilityLabel={t.bodyPlaceholder}
                    multiline
                    textAlignVertical="top"
                    className="min-h-40 flex-1 text-[17px] leading-7"
                    style={{ fontFamily: noteFonts.regular, color: NOTE_INK, padding: 0 }}
                  />

                )}

          </View>

          {showsOptions && (

            <>
              <View className="mt-6 gap-3">
                <Text className="px-1 text-sm font-semibold text-fg/80">{t.color}</Text>
                <View accessibilityRole="radiogroup" accessibilityLabel={t.color} className="flex-row justify-between px-1">
                  {noteColorIds.map((color) => {

                    const isSelected = color === note.color

                    return (

                      <Pressable
                        key={color}
                        accessibilityRole="radio"
                        accessibilityLabel={t.colors[color]}
                        accessibilityState={{ checked: isSelected }}
                        hitSlop={6}
                        onPress={() => {

                          tapHaptic()
                          update({ color })

                        }}
                        style={[styles.swatch, { backgroundColor: noteColors[color], borderColor: isSelected ? fg : 'transparent' }]}
                      >
                        {isSelected && <Icon name="check" size={18} color={NOTE_INK} />}
                      </Pressable>

                    )

                  })}
                </View>
              </View>

              <View className="mt-6 flex-row flex-wrap gap-3">
                <ToolButton icon={note.items ? 'note' : 'tasks'} label={note.items ? t.toText : t.toChecklist} onPress={toggleChecklist} />
                {!note.photo && <ToolButton icon="image" label={t.addPhoto} onPress={addPhoto} />}
              </View>

              {photoStatus === 'error' && <View className="mt-3"><ErrorMessage>{t.photoError}</ErrorMessage></View>}
            </>

          )}

        </Animated.ScrollView>
      </LayoutAnimationConfig>
    </Animated.View>
  )
}

const styles = StyleSheet.create({

  sheet: { gap: 16, padding: 20, borderRadius: 32, overflow: 'hidden' },
  photo: { height: 220, borderRadius: 20 },
  photoRemove: { position: 'absolute', top: 10, right: 10, width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255, 255, 255, 0.8)' },
  check: { width: 24, height: 24, borderRadius: 12, borderWidth: 2, borderColor: NOTE_INK, alignItems: 'center', justifyContent: 'center' },
  itemRemove: { width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  swatch: { width: SWATCH_SIZE, height: SWATCH_SIZE, borderRadius: SWATCH_SIZE / 2, borderWidth: 3, alignItems: 'center', justifyContent: 'center' },

})