import { useRef, useState, type ReactNode } from 'react'
import { Text, View } from 'react-native'
import Animated, { useAnimatedScrollHandler, type SharedValue } from 'react-native-reanimated'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { AnswerOption } from '@/components/challenge/answerOption'
import { Icon } from '@/components/icon'
import { MathText } from '@/components/math/mathText'
import { PressableScale } from '@/components/pressableScale'
import { PrimaryButton } from '@/components/primaryButton'
import { recordCompletedTask } from '@/db/tasks'
import { useDatabase } from '@/db/useDatabase'
import { useStrings } from '@/i18n/useStrings'
import { toDateKey } from '@/lib/calendar'
import { resultHaptic } from '@/lib/haptics'
import { toPlainText } from '@/lib/latex/plainText'
import { enterFromBelow } from '@/lib/motion'
import { isAcceptedAnswer } from '@/lib/taskBank/answers'
import type { BankTask } from '@/lib/taskBank/types'
import { useSessionStore } from '@/stores/sessionStore'
import { useTaskBankStore } from '@/stores/taskBankStore'
import { useAppTheme } from '@/theme/appTheme'
import { getResultColor } from '@/theme/results'
import { isTopicId } from '@/theme/topics'
import { BlankField } from './blankField'
import { StatementRow } from './statementRow'

type Phase = 'answering' | 'revealed' | 'done'

type TaskSolverProps = {

  task: BankTask
  topicId: string
  path: string
  isAtTop: SharedValue<boolean>
  hasNext: boolean
  onNext: () => void

}

function Card({ label, children }: { label: string, children: ReactNode }) {

  return (

    <View accessibilityLiveRegion="polite" className="gap-3 rounded-3xl border border-fg/10 bg-bg/55 p-5">
      <Text className="text-sm font-semibold text-fg/80">{label}</Text>
      {children}
    </View>
  )
}

export function TaskSolver({ task, topicId, path, isAtTop, hasNext, onNext }: TaskSolverProps) {

  const t = useStrings().taskBank
  const db = useDatabase()
  const insets = useSafeAreaInsets()
  const { fg, bg, isDark } = useAppTheme()
  const accountId = useSessionStore((state) => state.activeAccountId) ?? -1
  const saveResult = useTaskBankStore((state) => state.saveResult)
  const scrollView = useRef<Animated.ScrollView>(null)
  const [phase, setPhase] = useState<Phase>('answering')
  const [isCorrect, setIsCorrect] = useState(false)
  const [selected, setSelected] = useState<number | null>(null)
  const [picks, setPicks] = useState<(boolean | null)[]>(() => (task.type === 'truefalse' ? task.statements.map(() => null) : []))
  const [values, setValues] = useState<string[]>(() => (task.type === 'fill' ? task.blanks.map(() => '') : []))
  const isSelfGraded = task.type === 'open' || task.type === 'proof'
  const isRevealed = phase !== 'answering'

  const trackTop = useAnimatedScrollHandler(({ contentOffset }) => {

    isAtTop.set(contentOffset.y <= 0)

  })

  const canCheck = task.type === 'choice'
    ? selected !== null
    : task.type === 'truefalse'
      ? picks.every((pick) => pick !== null)
      : task.type === 'fill'
        ? values.every((value) => value.trim() !== '')
        : true

  function grade() {

    if (task.type === 'choice') return selected === task.answer
    if (task.type === 'truefalse') return task.statements.every((statement, index) => picks[index] === statement.answer)
    if (task.type === 'fill') return task.blanks.every((blank, index) => isAcceptedAnswer(values[index], blank.answers))

    return false

  }

  function finish(correct: boolean) {

    setIsCorrect(correct)
    setPhase('done')
    saveResult(accountId, path, correct)
    resultHaptic(correct)

    if (isTopicId(topicId)) {

      try {

        recordCompletedTask(db, accountId, topicId, toDateKey(new Date())).run()

      } catch { }

    }
  }

  function check() {

    if (!canCheck || isRevealed) return

    if (isSelfGraded) setPhase('revealed')
    else finish(grade())

  }

  return (

    <View className="flex-1">

      <Animated.ScrollView
        ref={scrollView}
        onScroll={trackTop}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ flexGrow: 1, paddingHorizontal: 20, paddingTop: 20, paddingBottom: 24, gap: 24 }}
        onContentSizeChange={() => {

          if (isRevealed) scrollView.current?.scrollToEnd()

        }}
      >

        <View className="gap-3">

          <View className="flex-row items-center justify-center gap-2">
            <Icon name="star" size={20} color={fg} />
            <Text className="text-base font-semibold leading-5 text-fg" style={{ includeFontPadding: false }}>{t.points(task.points)}</Text>
          </View>

          <MathText text={task.prompt} size={19} centered />

        </View>

        {task.type === 'choice' && (

          <View accessibilityRole="radiogroup" className="gap-3">
            {task.options.map((option, index) => (

              <AnswerOption
                key={index}
                index={index}
                text={toPlainText(option)}
                content={<MathText text={option} size={18} weight="semibold" />}
                isSelected={index === selected}
                isRevealed={isRevealed}
                isCorrect={index === task.answer}
                onSelect={() => setSelected(index)}
              />

            ))}
          </View>

        )}

        {task.type === 'truefalse' && (

          <View className="gap-3">
            {task.statements.map((statement, index) => (

              <StatementRow
                key={index}
                index={index}
                text={statement.text}
                value={picks[index]}
                answer={statement.answer}
                isRevealed={isRevealed}
                onChange={(value) => setPicks((current) => current.map((pick, other) => (other === index ? value : pick)))}
              />

            ))}
          </View>

        )}

        {task.type === 'fill' && (

          <View className="gap-6">
            {task.blanks.map((blank, index) => (

              <BlankField
                key={index}
                text={blank.text}
                value={values[index]}
                accepted={blank.answers[0]}
                isCorrect={isAcceptedAnswer(values[index], blank.answers)}
                isRevealed={isRevealed}
                isLast={index === task.blanks.length - 1}
                onChange={(value) => setValues((current) => current.map((item, other) => (other === index ? value : item)))}
                onSubmit={() => {

                  if (index === task.blanks.length - 1) check()

                }}
              />

            ))}
          </View>

        )}

        {isRevealed && (

          <Animated.View entering={enterFromBelow(0)}>
            <View className="gap-3">

              {phase === 'done' && (

                <View
                  accessibilityLiveRegion="polite"
                  className="flex-row items-center gap-3 rounded-3xl px-5 py-4"
                  style={{ backgroundColor: getResultColor(isCorrect, isDark) }}
                >
                  <Icon name={isCorrect ? 'check' : 'close'} size={22} color={bg} />
                  <Text className="text-lg font-semibold" style={{ color: bg }}>{isCorrect ? t.correct : t.wrong}</Text>
                </View>

              )}

              {task.type === 'open' && (

                <Card label={t.answer}>
                  <MathText text={task.answer} size={18} weight="semibold" />
                </Card>

              )}

              <Card label={t.solution}>
                <MathText text={task.solution} size={17} />
              </Card>

            </View>
          </Animated.View>

        )}

      </Animated.ScrollView>

      <View className="gap-3 px-5 pt-3" style={{ paddingBottom: insets.bottom + 24 }}>

        {phase === 'revealed' ? (

          <View className="gap-3">

            <Text className="text-center text-base text-fg/80">{t.selfCheck}</Text>

            <View className="flex-row gap-3">

              <View className="flex-1">
                <PressableScale accessibilityLabel={t.markWrong} onPress={() => finish(false)}>
                  <View className="h-14 items-center justify-center rounded-3xl border border-fg/15 bg-fg/10 px-4">
                    <Text className="text-lg font-semibold text-fg">{t.markWrong}</Text>
                  </View>
                </PressableScale>
              </View>

              <View className="flex-1">
                <PressableScale accessibilityLabel={t.markCorrect} onPress={() => finish(true)}>
                  <View className="h-14 items-center justify-center rounded-3xl bg-fg px-4">
                    <Text className="text-lg font-semibold text-bg">{t.markCorrect}</Text>
                  </View>
                </PressableScale>
              </View>

            </View>
          </View>

        ) : (

          <PrimaryButton
            label={phase === 'done' ? (hasNext ? t.next : t.backToTopic) : isSelfGraded ? t.showSolution : t.check}
            disabled={phase === 'answering' && !canCheck}
            onPress={phase === 'done' ? onNext : check}
          />
        )}
      </View>
    </View>
  )
}