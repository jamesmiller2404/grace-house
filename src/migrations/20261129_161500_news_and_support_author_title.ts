import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "news_and_support" ADD COLUMN IF NOT EXISTS "author_title" varchar;
    ALTER TABLE "_news_and_support_v" ADD COLUMN IF NOT EXISTS "version_author_title" varchar;
  `)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "_news_and_support_v" DROP COLUMN IF EXISTS "version_author_title";
    ALTER TABLE "news_and_support" DROP COLUMN IF EXISTS "author_title";
  `)
}
