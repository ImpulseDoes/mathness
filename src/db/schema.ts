import { sql } from 'drizzle-orm'
import { index, integer, primaryKey, sqliteTable, text } from 'drizzle-orm/sqlite-core'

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

export const days = sqliteTable(

  'days',
  {

    accountId: integer('account_id')
      .notNull()
      .references(() => accounts.id, { onDelete: 'cascade' }),

    date: text('date').notNull(),
    progress: integer('progress').notNull().default(0),

  },
  (table) => [primaryKey({ columns: [table.accountId, table.date] })],

)

export const completedTasks = sqliteTable(

  'completed_tasks',
  {

    id: integer('id').primaryKey({ autoIncrement: true }),

    accountId: integer('account_id')
      .notNull()
      .references(() => accounts.id, { onDelete: 'cascade' }),

    topic: text('topic').notNull(),
    date: text('date').notNull(),

  },
  (table) => [index('completed_tasks_account_date').on(table.accountId, table.date)],

)

export const challengeAnswers = sqliteTable(

  'challenge_answers',
  {

    accountId: integer('account_id')
      .notNull()
      .references(() => accounts.id, { onDelete: 'cascade' }),

    date: text('date').notNull(),
    slot: integer('slot').notNull(),
    topic: text('topic').notNull(),
    answer: integer('answer').notNull(),
    isCorrect: integer('is_correct', { mode: 'boolean' }).notNull(),

  },
  (table) => [primaryKey({ columns: [table.accountId, table.date, table.slot] })],

)

export type Account = typeof accounts.$inferSelect
export type ChallengeAnswer = typeof challengeAnswers.$inferSelect