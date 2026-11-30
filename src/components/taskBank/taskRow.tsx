import { Text, View } from 'react-native'
import { Icon } from '@/components/icon'
import { ExpandTile } from '@/components/overlay/expandTile'
import { useStrings } from '@/i18n/useStrings'
import type { BankTask, TaskResult } from '@/lib/taskBank/types'
import { useAppTheme } from '@/theme/appTheme'
import { getResultColor } from '@/theme/results'

type TaskCardProps = {

  position: number
  task: BankTask
  result: TaskResult | undefined

}

export function TaskCard({ position, task, result }: TaskCardProps) {

  const t = useStrings().taskBank
  const { fgMuted, bg, isDark } = useAppTheme()

  return (

    <View className="flex-row items-center gap-4 rounded-3xl border border-fg/10 bg-bg/55 px-4 py-3">

      <View
        className={result ? "h-10 w-10 items-center justify-center rounded-full" : "h-10 w-10 items-center justify-center rounded-full bg-fg/10"}
        style={result ? { backgroundColor: getResultColor(result.isCorrect, isDark) } : undefined}
      >
        {result
          ? <Icon name={result.isCorrect ? 'check' : 'close'} size={20} color={bg} />
          : <Text className="text-sm font-bold text-fg">{position}</Text>}
      </View>

      <View className="flex-1">
        <Text className="text-base font-semibold text-fg">{t.task(String(position))}</Text>
        <Text className="text-sm text-fg/80">{`${t.types[task.type]} · ${t.points(task.points)}`}</Text>
      </View>

      <Icon name="chevronRight" size={22} color={fgMuted} />

    </View>
  )
}

type TaskRowProps = {

  path: string
  position: number
  task: BankTask | undefined
  result: TaskResult | undefined

}

export function TaskRow({ path, position, task, result }: TaskRowProps) {

  const t = useStrings().taskBank

  if (!task) return <View className="h-[68px] rounded-3xl bg-fg/5" />

  const status = result ? (result.isCorrect ? t.correct : t.wrong) : t.todo

  return (

    <ExpandTile level="task" id={path} accessibilityLabel={`${t.task(String(position))}, ${t.types[task.type]} · ${t.points(task.points)}, ${status}`}>
      <TaskCard position={position} task={task} result={result} />
    </ExpandTile>
  )
}