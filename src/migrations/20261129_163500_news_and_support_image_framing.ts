import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "news_and_support" ADD COLUMN IF NOT EXISTS "image_position_x" numeric DEFAULT 50;
    ALTER TABLE "news_and_support" ADD COLUMN IF NOT EXISTS "image_position_y" numeric DEFAULT 50;
    ALTER TABLE "news_and_support" ADD COLUMN IF NOT EXISTS "image_zoom" numeric DEFAULT 100;
    ALTER TABLE "_news_and_support_v" ADD COLUMN IF NOT EXISTS "version_image_position_x" numeric DEFAULT 50;
    ALTER TABLE "_news_and_support_v" ADD COLUMN IF NOT EXISTS "version_image_position_y" numeric DEFAULT 50;
    ALTER TABLE "_news_and_support_v" ADD COLUMN IF NOT EXISTS "version_image_zoom" numeric DEFAULT 100;
  `)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "_news_and_support_v" DROP COLUMN IF EXISTS "version_image_zoom";
    ALTER TABLE "_news_and_support_v" DROP COLUMN IF EXISTS "version_image_position_y";
    ALTER TABLE "_news_and_support_v" DROP COLUMN IF EXISTS "version_image_position_x";
    ALTER TABLE "news_and_support" DROP COLUMN IF EXISTS "image_zoom";
    ALTER TABLE "news_and_support" DROP COLUMN IF EXISTS "image_position_y";
    ALTER TABLE "news_and_support" DROP COLUMN IF EXISTS "image_position_x";
  `)
}
