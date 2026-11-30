import { router } from 'expo-router'
import { Text, View } from 'react-native'
import { Icon } from '@/components/icon'
import { PressableScale } from '@/components/pressableScale'
import { useStrings } from '@/i18n/useStrings'
import type { BankTask, TaskResult } from '@/lib/taskBank/types'
import { useAppTheme } from '@/theme/appTheme'
import { getResultColor } from '@/theme/results'

type TaskRowProps = {

  topicId: string
  path: string
  position: number
  task: BankTask | undefined
  result: TaskResult | undefined

}

export function TaskRow({ topicId, path, position, task, result }: TaskRowProps) {

  const t = useStrings().taskBank
  const { fgMuted, bg, isDark } = useAppTheme()

  if (!task) return <View className="h-[68px] rounded-3xl bg-fg/5" />

  const title = t.task(task.number ?? String(position))
  const status = result ? (result.isCorrect ? t.correct : t.wrong) : t.todo
  const details = `${t.types[task.type]} · ${t.points(task.points)}`

  return (

    <PressableScale
      accessibilityLabel={`${title}, ${details}, ${status}`}
      onPress={() => router.push({ pathname: '/task', params: { topic: topicId, path } })}
    >
      <View className="flex-row items-center gap-4 rounded-3xl border border-fg/10 bg-bg/55 px-4 py-3">

        <View
          className={result ? "h-10 w-10 items-center justify-center rounded-full" : "h-10 w-10 items-center justify-center rounded-full bg-fg/10"}
          style={result ? { backgroundColor: getResultColor(result.isCorrect, isDark) } : undefined}
        >
          {result
            ? <Icon name={result.isCorrect ? 'check' : 'close'} size={20} color={bg} />
            : <Text className="text-sm font-bold text-fg">{task.number ?? position}</Text>}
        </View>

        <View className="flex-1">
          <Text className="text-base font-semibold text-fg">{title}</Text>
          <Text className="text-sm text-fg/80">{details}</Text>
        </View>

        <Icon name="chevronRight" size={22} color={fgMuted} />

      </View>
    </PressableScale>
  )
}