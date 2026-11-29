import { useLocalSearchParams } from 'expo-router'
import { useEffect, useState } from 'react'
import { Keyboard, KeyboardAvoidingView, StyleSheet, useWindowDimensions, View } from 'react-native'
import { GestureDetector } from 'react-native-gesture-handler'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { Icon } from '@/components/icon'
import { LikeButton } from '@/components/notes/likeButton'
import { NoteExpandScreen } from '@/components/notes/noteExpandScreen'
import { NotePage, PAGE_GAP } from '@/components/notes/notePage'
import { NotePeeks } from '@/components/notes/notePeeks'
import { PressableScale } from '@/components/pressableScale'
import { useNoteGestures } from '@/hooks/useNoteGestures'
import { useOverlay } from '@/hooks/useOverlay'
import { useStrings } from '@/i18n/useStrings'
import { moveStageOrigin, NEW_NOTE_TILE, noteStage } from '@/lib/noteStage'
import { createId, hasContent, useNotebookStore, type Note } from '@/stores/notebookStore'
import { useSessionStore } from '@/stores/sessionStore'
import { useAppTheme } from '@/theme/appTheme'
import { noteColors } from '@/theme/noteColors'
import { getErrorColor } from '@/theme/results'

const DONE_SIZE = 48
const SHEET_TOP = 80
const SHEET_HEIGHT = 0.75
const { save, remove } = useNotebookStore.getState()

function findNote(id: string | undefined) {

  return useNotebookStore.getState().notes.find((note) => note.id === id)

}

function createNote(accountId: number, groupId: string | null): Note {

  return { id: createId(), accountId, title: '', body: '', items: null, photo: null, color: 'yellow', isImportant: false, isGroup: false, groupId, updatedAt: Date.now() }

}

export default function NoteScreen() {

  const t = useStrings().notes
  const insets = useSafeAreaInsets()
  const { fg, isDark } = useAppTheme()
  const { id, groupId } = useLocalSearchParams<{ id?: string, groupId?: string }>()
  const accountId = useSessionStore((state) => state.activeAccountId) ?? -1
  const [isCreating] = useState(() => !findNote(id))
  const [draft, setDraft] = useState(() => findNote(id) ?? createNote(accountId, groupId ?? null))
  const [activeId, setActiveId] = useState(draft.id)
  const [deleted, setDeleted] = useState<{ note: Note, pages: Note[] } | null>(null)
  const allNotes = useNotebookStore((state) => state.notes)
  const { width, height } = useWindowDimensions()
  const overlay = useOverlay({

    fallback: '/notes',
    sharedProgress: noteStage.progress,

    onBack: () => {

      closeEditor()

      return true

    },

  })

  const active = allNotes.find((note) => note.id === activeId)
  const current = active ?? deleted?.note ?? draft
  const pages = deleted ? deleted.pages : active ? allNotes.filter((note) => !note.isGroup && note.accountId === active.accountId && note.groupId === active.groupId) : [draft]
  const activeIndex = Math.max(0, pages.findIndex((note) => note.id === activeId))
  const [isOpened, setIsOpened] = useState(false)
  const [isClosing, setIsClosing] = useState(false)
  const visible = isOpened ? pages.slice(Math.max(0, activeIndex - 1), activeIndex + 2) : pages.slice(activeIndex, activeIndex + 1)

  const gestures = useNoteGestures({

    overlay,
    pageWidth: width + PAGE_GAP,
    height,
    count: pages.length,
    initialIndex: activeIndex,

    onSettle: (index) => {

      Keyboard.dismiss()

      if (!pages[index]) return

      setActiveId(pages[index].id)
      moveStageOrigin(pages[index].id)

    },

    onPrepareClose: () => {

      prepareClose()

    },

    onClose: () => {

      closeEditor()

    },

  })

  const { position, activeIndex: activeIndexValue } = gestures

  useEffect(() => {

    position.set(activeIndex)
    activeIndexValue.set(activeIndex)

  }, [activeIndex, position, activeIndexValue])

  function changeDraft(note: Note) {

    if (note.id === draft.id) setDraft(note)

  }

  function toggleImportant() {

    const next = { ...current, isImportant: !current.isImportant }

    changeDraft(next)

    if (active || hasContent(next)) save(next)

  }

  function prepareClose() {

    return moveStageOrigin(active ? current.id : NEW_NOTE_TILE)

  }

  async function closeEditor() {

    setIsClosing(true)
    Keyboard.dismiss()
    await prepareClose()
    overlay.close()

  }

  function deleteNote() {

    setIsClosing(true)
    setDeleted({ note: current, pages })
    Keyboard.dismiss()
    remove(current.id)
    noteStage.origin.set(null)
    overlay.close()

  }

  return (

    <NoteExpandScreen overlay={overlay} color={noteColors[current.color]} sheet={{ x: 20, y: insets.top + SHEET_TOP, width: width - 40, height: height * SHEET_HEIGHT }} onOpened={() => setIsOpened(true)}>
      <GestureDetector gesture={gestures.closeGesture}>
        <View collapsable={false} style={styles.fill}>

          <View className="flex-row items-center gap-3 px-5 pb-3" style={{ paddingTop: insets.top + 12 }}>

            <LikeButton
              isLiked={current.isImportant}
              label={current.isImportant ? t.unmarkImportant : t.markImportant}
              size={48}
              iconSize={22}
              iconColor={fg}
              style={{ borderWidth: 1, borderColor: `${fg.replace('rgb', 'rgba').replace(')', ', 0.15)')}`, backgroundColor: `${fg.replace('rgb', 'rgba').replace(')', ', 0.1)')}` }}
              onToggle={toggleImportant}
            />

            {active && (

              <PressableScale
                accessibilityLabel={t.delete}
                onPress={deleteNote}
                className="h-12 w-12 items-center justify-center rounded-full border border-fg/15 bg-fg/10"
              >
                <Icon name="trash" size={22} color={getErrorColor(isDark)} />
              </PressableScale>

            )}

            <View className="flex-1" />

            <PressableScale accessibilityLabel={t.save} onPress={closeEditor}>
              <View style={styles.done}>
                <Icon name="done" size={26} color="#ffffff" />
              </View>
            </PressableScale>

          </View>

          <GestureDetector gesture={gestures.swipeGesture}>
            <KeyboardAvoidingView behavior="padding" enabled={!isClosing} style={styles.fill}>
              {visible.map((note) => (

                <NotePage
                  key={note.id}
                  noteId={note.id}
                  draft={note.id === draft.id ? draft : note}
                  showsOptions={isCreating && note.id === draft.id}
                  index={pages.indexOf(note)}
                  width={width}
                  position={position}
                  activeIndex={activeIndexValue}
                  isAtTop={gestures.isAtTop}
                  hasPeeks={pages.length > 1}
                  onDraftChange={changeDraft}
                />

              ))}
            </KeyboardAvoidingView>
          </GestureDetector>

          {isOpened && <NotePeeks pages={pages} activeIndex={activeIndex} width={width} position={position} onSelect={gestures.goTo} />}

        </View>
      </GestureDetector>
    </NoteExpandScreen>
  )
}

const styles = StyleSheet.create({

  fill: { flex: 1 },
  done: { width: DONE_SIZE, height: DONE_SIZE, borderRadius: DONE_SIZE / 2, alignItems: 'center', justifyContent: 'center', backgroundColor: '#000000', borderWidth: 1, borderColor: 'rgba(255, 255, 255, 0.15)' },

})