import { Redirect } from 'expo-router'
import { TabList, Tabs, TabSlot, TabTrigger } from 'expo-router/ui'
import { View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { GrainyGradient } from '@/components/grainyGradient'
import { NavBar, navBarHeight } from '@/components/navBar/navBar'
import { tabs } from '@/components/navBar/tabs'
import type { Account } from '@/db/schema'
import { useActiveAccount } from '@/hooks/useActiveAccount'
import { useRecordLogin } from '@/hooks/useDays'
import { useIntroReveal } from '@/hooks/useIntroReveal'
import { useAppTheme } from '@/theme/appTheme'

function RevealedNavBar({ account }: { account: Account }) {

  const isRevealed = useIntroReveal()

  return isRevealed && <NavBar account={account} />

}

export default function TabsLayout() {

  const insets = useSafeAreaInsets()
  const { bg } = useAppTheme()
  const { account, isLoading } = useActiveAccount()

  useRecordLogin(account?.id)

  return (

    <>
      {!account && !isLoading && <Redirect href="/onboarding" />}

      <Tabs style={{ flex: 1, backgroundColor: bg }}>

        <View style={{ flex: 1, overflow: 'hidden', borderBottomLeftRadius: 36, borderBottomRightRadius: 36 }}>
          <GrainyGradient />
          <TabSlot />
        </View>

        <View style={{ height: navBarHeight(insets.bottom) }}>
          {account && <RevealedNavBar account={account} />}
        </View>

        <TabList style={{ display: 'none' }}>
          {tabs.map((tab) => (

            <TabTrigger key={tab.name} name={tab.name} href={tab.href} />

          ))}
        </TabList>

      </Tabs>
    </>
  )
}