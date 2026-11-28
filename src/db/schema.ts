import { sql } from 'drizzle-orm'
import { integer, sqliteTable, text } from 'drizzle-orm/sqlite-core'

export const accounts = sqliteTable('accounts', {

  id: integer('id').primaryKey({ autoIncrement: true }),
  name: text('name').notNull(),
  avatar: text('avatar').notNull().default('fox'),
  orb: text('orb').notNull().default('blue'),
  photo: text('photo'),
  palette: text('palette').notNull().default('ocean'),

  createdAt: integer('created_at', { mode: 'timestamp' })
    .notNull()
    .default(sql`(unixepoch())`),

})

export type Account = typeof accounts.$inferSelect