import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS "news_and_support_settings" (
      "id" serial PRIMARY KEY NOT NULL,
      "page_enabled" boolean DEFAULT true,
      "show_news" boolean DEFAULT true,
      "show_support" boolean DEFAULT true,
      "updated_at" timestamp(3) with time zone,
      "created_at" timestamp(3) with time zone
    );
  `)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
    DROP TABLE IF EXISTS "news_and_support_settings" CASCADE;
  `)
}
