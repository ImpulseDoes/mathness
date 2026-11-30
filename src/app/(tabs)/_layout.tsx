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
import { BankStage } from '@/components/taskBank/bankStage'
import { TaskStageProvider } from '@/components/taskStage/taskStageProvider'
import type { Account } from '@/db/schema'
import { useActiveAccount } from '@/hooks/useActiveAccount'
import { useRecordLogin } from '@/hooks/useDays'
import { useIntroReveal } from '@/hooks/useIntroReveal'
import { useOverlayStore } from '@/stores/overlayStore'
import { useAppTheme } from '@/theme/appTheme'

function RevealedNavBar({ account }: { account: Account }) {

  const isRevealed = useIntroReveal()

  return isRevealed && <NavBar account={account} />

}

export default function TabsLayout() {

  const insets = useSafeAreaInsets()
  const { bg } = useAppTheme()
  const { account, isLoading } = useActiveAccount()
  const isBankOpen = useOverlayStore((state) => state.isBankOpen)
  const needsAccount = !account && !isLoading

  useRecordLogin(account?.id)

  useFocusEffect(useCallback(() => {

    if (needsAccount) router.push('/onboarding')

  }, [needsAccount]))

  return (

    <TaskStageProvider>
      <Tabs activityEnabled={false} style={{ flex: 1, backgroundColor: bg }}>

        <TabPagerProvider>

          <View
            collapsable={false}
            accessibilityElementsHidden={isBankOpen}
            importantForAccessibility={isBankOpen ? 'no-hide-descendants' : 'auto'}
            style={{ flex: 1 }}
          >

            <TabPages />

            <View style={{ height: navBarHeight(insets.bottom) }}>
              {account && <RevealedNavBar account={account} />}
            </View>

          </View>

          <NotificationsSheet />

          {account && <AccountMenu account={account} />}

          <NoteBackdrop />

          <BankStage />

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