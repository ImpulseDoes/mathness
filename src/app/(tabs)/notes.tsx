import { router, useFocusEffect, useIsFocused, type Href } from 'expo-router'
import { useCallback, useDeferredValue, useRef, useState } from 'react'
import { BackHandler, StyleSheet, Text, TextInput, View } from 'react-native'
import Animated, { FadeIn, FadeOut, SlideInRight } from 'react-native-reanimated'
import { EmptyState } from '@/components/emptyState'
import { Icon } from '@/components/icon'
import { IconButton } from '@/components/iconButton'
import { FilterBar } from '@/components/notes/filterBar'
import { FilterChips } from '@/components/notes/filterChips'
import { GroupCardContent, NoteCardContent } from '@/components/notes/noteCard'
import { NoteGrid } from '@/components/notes/noteGrid'
import { PressableScale } from '@/components/pressableScale'
import { PrimaryButton } from '@/components/primaryButton'
import { TabScreen } from '@/components/tabScreen'
import { useNow } from '@/hooks/useNow'
import { useStrings } from '@/i18n/useStrings'
import { appear, CONTENT_IN, CONTENT_OUT_MS, disappear } from '@/lib/motion'
import { moveStageOrigin, NEW_NOTE_TILE, registerTile } from '@/lib/noteStage'
import { getVisibleNotes, type NoteFilter } from '@/lib/notes'
import { useNotebookStore, type Note } from '@/stores/notebookStore'
import { useSessionStore } from '@/stores/sessionStore'
import { useAppTheme } from '@/theme/appTheme'

const FAB_SIZE = 64
const FAB_GAP = 16
const filters: NoteFilter[] = ['all', 'important', 'todo']
const { save, reorder, merge, ungroup } = useNotebookStore.getState()
const enterHeader = SlideInRight.duration(CONTENT_IN.duration).easing(CONTENT_IN.easing)
const fadeIn = FadeIn.duration(220)
const fadeOut = FadeOut.duration(CONTENT_OUT_MS)

export default function NotesScreen() {

  const t = useStrings().notes
  const { fg, bg } = useAppTheme()
  const now = useNow()
  const accountId = useSessionStore((state) => state.activeAccountId)
  const isFocused = useIsFocused()
  const latestNotes = useNotebookStore((state) => state.notes)
  const settledNotes = useDeferredValue(latestNotes)
  const allNotes = isFocused ? latestNotes : settledNotes
  const hasDragged = useNotebookStore((state) => state.hasDragged)
  const [filter, setFilter] = useState<NoteFilter>('all')
  const [openGroupId, setOpenGroupId] = useState<string | null>(null)
  const isOpening = useRef(false)
  const notes = allNotes.filter((note) => note.accountId === accountId)
  const group = notes.find((note) => note.id === openGroupId && note.isGroup) ?? null
  const groupId = group?.id ?? null
  const shown = getVisibleNotes(notes, filter, groupId)
  const noteCount = notes.filter((note) => !note.isGroup).length
  const canDrag = groupId !== null || filter === 'all'

  useFocusEffect(useCallback(() => {

    isOpening.current = false

  }, []))

  useFocusEffect(() => {

    if (!groupId) return

    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {

      setOpenGroupId(null)

      return true

    })

    return () => subscription.remove()

  })

  function membersOf(note: Note) {

    return notes.filter((member) => member.groupId === note.id)

  }

  function getLabel(note: Note) {

    return note.isGroup ? t.group.label(note.title || t.group.untitled, t.group.count(membersOf(note).length)) : note.title || t.untitled

  }

  async function openEditor(tileId: string, href: Href) {

    if (isOpening.current) return

    isOpening.current = true
    await moveStageOrigin(tileId)
    router.push(href)

  }

  function open(note: Note) {

    if (note.isGroup) setOpenGroupId(note.id)
    else openEditor(note.id, { pathname: '/note', params: { id: note.id } })

  }

  function addNote() {

    openEditor(NEW_NOTE_TILE, groupId ? { pathname: '/note', params: { groupId } } : '/note')

  }

  return (

    <View style={styles.page}>

      <TabScreen title={t.title} paddingBottom={FAB_SIZE + FAB_GAP * 2}>

        {noteCount === 0
          ? (

              <Animated.View entering={fadeIn} exiting={fadeOut} style={styles.emptyRoot}>
                <EmptyState icon="note" title={t.emptyTitle} description={t.emptyDescription} />
                <PrimaryButton label={t.add} onPress={addNote} />
              </Animated.View>

            )
          : (

              <Animated.View entering={fadeIn} exiting={fadeOut} style={styles.content}>

                <View collapsable={false} style={styles.header}>

                  <FilterBar isHidden={group !== null}>
                    <FilterChips
                      value={filter}
                      onChange={setFilter}
                      chips={filters.map((id) => ({ id, label: t.filters[id], badge: id === 'all' ? noteCount : getVisibleNotes(notes, id, null).length }))}
                    />
                  </FilterBar>

                  {group && (

                    <Animated.View key={group.id} entering={enterHeader} exiting={fadeOut} style={StyleSheet.absoluteFill}>
                      <View className="flex-row items-center gap-3 px-3">

                        <IconButton icon="arrowLeft" label={t.group.back} onPress={() => setOpenGroupId(null)} />

                        <TextInput
                          value={group.title}
                          onChangeText={(title) => save({ ...group, title })}
                          placeholder={t.group.untitled}
                          placeholderTextColor={fg}
                          accessibilityLabel={t.group.titlePlaceholder}
                          maxLength={40}
                          className="flex-1 text-[22px] font-bold text-fg"
                          style={styles.groupTitle}
                        />

                        <PressableScale
                          onPress={() => {

                            ungroup(group.id)
                            setOpenGroupId(null)

                          }}
                          className="h-12 flex-row items-center rounded-full border border-fg/15 bg-fg/10 px-4"
                        >
                          <Text className="text-base font-semibold text-fg">{t.group.ungroup}</Text>
                        </PressableScale>

                      </View>
                    </Animated.View>

                  )}

                </View>

                <Animated.View key={`${groupId ?? 'root'}-${filter}`} exiting={fadeOut} style={styles.notes}>

                  {!hasDragged && canDrag && shown.length > 1 && (

                    <Animated.View entering={appear} exiting={disappear} style={styles.hint}>
                      <Icon name="alert" size={16} color={fg} />
                      <Text className="flex-1 text-sm text-fg/80">{t.dragHint}</Text>
                    </Animated.View>

                  )}

                  {shown.length === 0
                    ? (

                        <Animated.View entering={fadeIn}>
                          <Text className="px-3 pt-6 text-center text-base text-fg/80">{t.emptyFilter}</Text>
                        </Animated.View>

                      )
                    : (

                        <View className="px-3">
                          <NoteGrid
                            notes={shown}
                            canDrag={canDrag}
                            canMerge={groupId === null}
                            getLabel={getLabel}
                            renderContent={(note) => (note.isGroup ? <GroupCardContent group={note} members={membersOf(note)} /> : <NoteCardContent note={note} now={now} />)}
                            onOpen={open}
                            onReorder={reorder}
                            onMerge={merge}
                          />
                        </View>

                      )}

                </Animated.View>

              </Animated.View>

            )}

      </TabScreen>

      {noteCount > 0 && (

        <View pointerEvents="box-none" style={styles.fabRow}>
          <PressableScale accessibilityLabel={t.add} onPress={addNote}>
            <View
              ref={(view) => {

                registerTile(NEW_NOTE_TILE, view)

                return () => registerTile(NEW_NOTE_TILE, null)

              }}
              collapsable={false}
              style={[styles.fab, { backgroundColor: fg }]}
            >
              <Icon name="add" size={28} color={bg} />
            </View>
          </PressableScale>
        </View>

      )}

    </View>
  )
}

const styles = StyleSheet.create({

  page: { flex: 1 },
  emptyRoot: { gap: 16 },
  content: { marginTop: 24, marginHorizontal: -12, gap: 18 },
  header: { height: 48 },
  notes: { gap: 18 },
  hint: { flexDirection: 'row', alignItems: 'center', gap: 8, marginHorizontal: 16 },
  groupTitle: { padding: 0 },
  fabRow: { position: 'absolute', left: 0, right: 0, bottom: FAB_GAP, alignItems: 'center' },
  fab: { width: FAB_SIZE, height: FAB_SIZE, borderRadius: FAB_SIZE / 2, alignItems: 'center', justifyContent: 'center', boxShadow: '0 6px 16px rgba(0, 0, 0, 0.25), 0 2px 4px rgba(0, 0, 0, 0.2)' },

})