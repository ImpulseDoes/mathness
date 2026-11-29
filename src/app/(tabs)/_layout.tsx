import { router, useFocusEffect } from 'expo-router'
import { TabList, Tabs, TabTrigger } from 'expo-router/ui'
import { useCallback } from 'react'
import { View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { AccountMenu } from '@/components/navBar/accountMenu'
import { NavBar, navBarHeight } from '@/components/navBar/navBar'
import { tabs } from '@/components/navBar/tabs'
import { NoteBackdrop } from '@/components/notes/noteBackdrop'
import { NotificationsSheet } from '@/components/notificationsSheet'
import { TabPagerProvider } from '@/components/tabPager/tabPagerProvider'
import { TabPages } from '@/components/tabPager/tabPages'
import { TaskStageProvider } from '@/components/taskStage/taskStageProvider'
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
  const needsAccount = !account && !isLoading

  useRecordLogin(account?.id)

  useFocusEffect(useCallback(() => {

    if (needsAccount) router.push('/onboarding')

  }, [needsAccount]))

  return (

    <TaskStageProvider>
      <Tabs activityEnabled={false} style={{ flex: 1, backgroundColor: bg }}>

        <TabPagerProvider>

          <TabPages />

          <View style={{ height: navBarHeight(insets.bottom) }}>
            {account && <RevealedNavBar account={account} />}
          </View>

          <NotificationsSheet />

          {account && <AccountMenu account={account} />}

          <NoteBackdrop />

        </TabPagerProvider>

        <TabList style={{ display: 'none' }}>
          {tabs.map((tab) => (

            <TabTrigger key={tab.name} name={tab.name} href={tab.href} />

          ))}
        </TabList>

      </Tabs>
    </TaskStageProvider>
  )
}