import { useMigrations } from 'drizzle-orm/expo-sqlite/migrator'
import * as SplashScreen from 'expo-splash-screen'
import { SQLiteProvider } from 'expo-sqlite'
import { useEffect, type ReactNode } from 'react'
import { Text, View } from 'react-native'
import migrations from '../../drizzle/migrations'
import { useDatabase } from './useDatabase'

export function DatabaseProvider({ children }: { children: ReactNode }) {

  return (

    <SQLiteProvider databaseName="mathness.db" options={{ enableChangeListener: true }}>
      <Migrations>{children}</Migrations>
    </SQLiteProvider>

  )

}

function Migrations({ children }: { children: ReactNode }) {

  const db = useDatabase()
  const { success, error } = useMigrations(db, migrations)

  useEffect(() => {

    if (success || error) SplashScreen.hideAsync()

  }, [success, error])

  if (error) {

    return (

      <View className="flex-1 items-center justify-center bg-black p-6">
        <Text className="text-center text-red-500">Database migration failed: {error.message}</Text>
      </View>

    )

  }

  if (!success) return null

  return children

}