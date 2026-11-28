import { useAppTheme } from '@/theme/appTheme'
import { Icon, type IconName } from './icon'
import { PressableScale } from './pressableScale'

type IconButtonProps = {

  icon: IconName
  label: string
  onPress: () => void

}

export function IconButton({ icon, label, onPress }: IconButtonProps) {

  const { fg } = useAppTheme()

  return (

    <PressableScale
      accessibilityLabel={label}
      onPress={onPress}
      className="h-12 w-12 items-center justify-center rounded-full border border-fg/15 bg-fg/10"
    >
      <Icon name={icon} size={22} color={fg} />
    </PressableScale>
  )
}