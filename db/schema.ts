import {integer,sqliteTable,text} from 'drizzle-orm/sqlite-core'
export const orders=sqliteTable("tickets",{
 id:integer().primaryKey({autoIncrement:true}),key:text().notNull().unique(),restaurant:integer().notNull(),qty:text().notNull(),cost:integer().notNull(),
 seat:integer(),guests:integer().notNull(),arrival:integer(),address:text(),created:integer().notNull(),status:integer().notNull().default(0)
})
