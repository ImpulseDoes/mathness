import { Image } from 'expo-image'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { Icon } from '@/components/icon'
import { useStrings } from '@/i18n/useStrings'
import { tapHaptic } from '@/lib/haptics'
import { NOTE_BODY_TOP } from '@/lib/noteShape'
import { formatAgo, previewItems } from '@/lib/notes'
import { photoUri } from '@/lib/photos'
import { useNotebookStore, type Note } from '@/stores/notebookStore'
import { noteFonts } from '@/theme/fonts'
import { NOTE_INK, noteColors } from '@/theme/noteColors'
import { LikeButton } from './likeButton'

const HEART_SIZE = 40
const COUNT_SIZE = 56
const INK_SOFT = 'rgba(28, 20, 9, 0.08)'

export function HeartButton({ note }: { note: Note }) {

  const t = useStrings().notes
  const toggleImportant = useNotebookStore((state) => state.toggleImportant)

  return (

    <LikeButton
      isLiked={note.isImportant}
      label={note.isImportant ? t.unmarkImportant : t.markImportant}
      size={HEART_SIZE}
      iconSize={20}
      iconColor={NOTE_INK}
      style={styles.heart}
      onToggle={() => toggleImportant(note.id)}
    />
  )
}

export function NoteCardContent({ note, now }: { note: Note, now: number }) {

  const t = useStrings().notes
  const toggleItem = useNotebookStore((state) => state.toggleItem)
  const items = previewItems(note)
  const hiddenCount = (note.items ?? []).filter((item) => item.text.trim() !== '').length - items.length
  const edited = t.edited(formatAgo(t.ago, note.updatedAt, now))

  return (

    <View className="gap-3 px-4 pb-4" style={styles.content}>

      <View className="flex-row items-start gap-2">
        <Text numberOfLines={3} className="flex-1 pt-1 text-[17px] leading-6" style={[styles.semibold, { color: NOTE_INK }]}>
          {note.title || t.untitled}
        </Text>
        <HeartButton note={note} />
      </View>

      {note.photo && (

        <>
          <Text className="-mt-2 text-xs" style={[styles.regular, styles.muted]}>{edited}</Text>
          <Image source={photoUri(note.photo)} contentFit="cover" style={styles.photo} accessibilityIgnoresInvertColors />
        </>

      )}

      {!note.photo && items.length > 0 && (

        <View className="gap-1.5">

          {items.map((item) => (

            <Pressable
              key={item.id}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: item.isDone }}
              onPress={() => {

                tapHaptic()
                toggleItem(note.id, item.id)

              }}
              className="h-11 flex-row items-center gap-2.5 rounded-full px-3"
              style={{ backgroundColor: INK_SOFT }}
            >
              <View style={[styles.check, item.isDone && { backgroundColor: NOTE_INK }]}>
                {item.isDone && <Icon name="check" size={14} color={noteColors[note.color]} />}
              </View>
              <Text
                numberOfLines={1}
                className="flex-1 text-[15px]"
                style={{ fontFamily: noteFonts.regular, color: NOTE_INK, opacity: item.isDone ? 0.6 : 1, textDecorationLine: item.isDone ? 'line-through' : 'none' }}
              >
                {item.text}
              </Text>
            </Pressable>

          ))}

          {hiddenCount > 0 && <Text className="px-3 text-sm" style={[styles.regular, styles.muted]}>{t.moreItems(hiddenCount)}</Text>}

        </View>

      )}

      {!note.photo && !note.items && note.body.trim() !== '' && (

        <Text numberOfLines={6} className="text-[15px] leading-[22px]" style={[styles.regular, { color: NOTE_INK, opacity: 0.8 }]}>{note.body}</Text>

      )}

      {!note.photo && <Text className="text-xs" style={[styles.regular, styles.muted]}>{edited}</Text>}

    </View>
  )
}

export function GroupCardContent({ group, members }: { group: Note, members: Note[] }) {

  const t = useStrings().notes

  return (

    <View className="flex-row items-center gap-4 px-4 pb-4" style={styles.content}>

      <View style={styles.count}>
        <Text className="text-[22px]" style={[styles.semibold, { color: NOTE_INK, fontVariant: ['tabular-nums'] }]}>{members.length}</Text>
      </View>

      <View className="flex-1 gap-1">

        <View className="flex-row items-center gap-1.5">
          {members.slice(0, 5).map((member) => (

            <View key={member.id} style={[styles.dot, { backgroundColor: noteColors[member.color] }]} />

          ))}
          <Text className="ml-1 text-xs" style={[styles.regular, styles.muted]}>{t.group.count(members.length)}</Text>
        </View>

        <Text numberOfLines={2} className="text-[19px] leading-6" style={[styles.semibold, { color: NOTE_INK }]}>{group.title || t.group.untitled}</Text>

      </View>

      <HeartButton note={group} />

    </View>
  )
}

const styles = StyleSheet.create({

  content: { paddingTop: NOTE_BODY_TOP + 12 },
  muted: { color: NOTE_INK, opacity: 0.75 },
  regular: { fontFamily: noteFonts.regular },
  semibold: { fontFamily: noteFonts.semibold },
  heart: { backgroundColor: INK_SOFT },
  check: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: NOTE_INK, alignItems: 'center', justifyContent: 'center' },
  photo: { height: 160, marginHorizontal: -8, marginBottom: -8, borderRadius: 18 },
  count: { width: COUNT_SIZE, height: COUNT_SIZE, borderRadius: COUNT_SIZE / 2, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255, 255, 255, 0.75)' },
  dot: { width: 10, height: 10, borderRadius: 5, borderWidth: 1.5, borderColor: 'rgba(28, 20, 9, 0.35)' },

})