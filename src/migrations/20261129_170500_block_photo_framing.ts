import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

const BLOCK_TABLES = [
  'custom_pages_blocks',
  'donate_blocks',
  'events_blocks',
  'feeding_the_streets_blocks',
  'intro_blocks',
  'mission_page_blocks',
  'stories_body',
  '_stories_v_version_body',
] as const

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "custom_pages_blocks" ADD COLUMN IF NOT EXISTS "image_position_x" numeric DEFAULT 50;
    ALTER TABLE "custom_pages_blocks" ADD COLUMN IF NOT EXISTS "image_position_y" numeric DEFAULT 50;
    ALTER TABLE "custom_pages_blocks" ADD COLUMN IF NOT EXISTS "image_zoom" numeric DEFAULT 100;

    ALTER TABLE "donate_blocks" ADD COLUMN IF NOT EXISTS "image_position_x" numeric DEFAULT 50;
    ALTER TABLE "donate_blocks" ADD COLUMN IF NOT EXISTS "image_position_y" numeric DEFAULT 50;
    ALTER TABLE "donate_blocks" ADD COLUMN IF NOT EXISTS "image_zoom" numeric DEFAULT 100;

    ALTER TABLE "events_blocks" ADD COLUMN IF NOT EXISTS "image_position_x" numeric DEFAULT 50;
    ALTER TABLE "events_blocks" ADD COLUMN IF NOT EXISTS "image_position_y" numeric DEFAULT 50;
    ALTER TABLE "events_blocks" ADD COLUMN IF NOT EXISTS "image_zoom" numeric DEFAULT 100;

    ALTER TABLE "feeding_the_streets_blocks" ADD COLUMN IF NOT EXISTS "image_position_x" numeric DEFAULT 50;
    ALTER TABLE "feeding_the_streets_blocks" ADD COLUMN IF NOT EXISTS "image_position_y" numeric DEFAULT 50;
    ALTER TABLE "feeding_the_streets_blocks" ADD COLUMN IF NOT EXISTS "image_zoom" numeric DEFAULT 100;

    ALTER TABLE "intro_blocks" ADD COLUMN IF NOT EXISTS "image_position_x" numeric DEFAULT 50;
    ALTER TABLE "intro_blocks" ADD COLUMN IF NOT EXISTS "image_position_y" numeric DEFAULT 50;
    ALTER TABLE "intro_blocks" ADD COLUMN IF NOT EXISTS "image_zoom" numeric DEFAULT 100;

    ALTER TABLE "mission_page_blocks" ADD COLUMN IF NOT EXISTS "image_position_x" numeric DEFAULT 50;
    ALTER TABLE "mission_page_blocks" ADD COLUMN IF NOT EXISTS "image_position_y" numeric DEFAULT 50;
    ALTER TABLE "mission_page_blocks" ADD COLUMN IF NOT EXISTS "image_zoom" numeric DEFAULT 100;

    ALTER TABLE "stories_body" ADD COLUMN IF NOT EXISTS "image_position_x" numeric DEFAULT 50;
    ALTER TABLE "stories_body" ADD COLUMN IF NOT EXISTS "image_position_y" numeric DEFAULT 50;
    ALTER TABLE "stories_body" ADD COLUMN IF NOT EXISTS "image_zoom" numeric DEFAULT 100;

    ALTER TABLE "_stories_v_version_body" ADD COLUMN IF NOT EXISTS "image_position_x" numeric DEFAULT 50;
    ALTER TABLE "_stories_v_version_body" ADD COLUMN IF NOT EXISTS "image_position_y" numeric DEFAULT 50;
    ALTER TABLE "_stories_v_version_body" ADD COLUMN IF NOT EXISTS "image_zoom" numeric DEFAULT 100;
  `)
  void BLOCK_TABLES
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "_stories_v_version_body" DROP COLUMN IF EXISTS "image_zoom";
    ALTER TABLE "_stories_v_version_body" DROP COLUMN IF EXISTS "image_position_y";
    ALTER TABLE "_stories_v_version_body" DROP COLUMN IF EXISTS "image_position_x";

    ALTER TABLE "stories_body" DROP COLUMN IF EXISTS "image_zoom";
    ALTER TABLE "stories_body" DROP COLUMN IF EXISTS "image_position_y";
    ALTER TABLE "stories_body" DROP COLUMN IF EXISTS "image_position_x";

    ALTER TABLE "mission_page_blocks" DROP COLUMN IF EXISTS "image_zoom";
    ALTER TABLE "mission_page_blocks" DROP COLUMN IF EXISTS "image_position_y";
    ALTER TABLE "mission_page_blocks" DROP COLUMN IF EXISTS "image_position_x";

    ALTER TABLE "intro_blocks" DROP COLUMN IF EXISTS "image_zoom";
    ALTER TABLE "intro_blocks" DROP COLUMN IF EXISTS "image_position_y";
    ALTER TABLE "intro_blocks" DROP COLUMN IF EXISTS "image_position_x";

    ALTER TABLE "feeding_the_streets_blocks" DROP COLUMN IF EXISTS "image_zoom";
    ALTER TABLE "feeding_the_streets_blocks" DROP COLUMN IF EXISTS "image_position_y";
    ALTER TABLE "feeding_the_streets_blocks" DROP COLUMN IF EXISTS "image_position_x";

    ALTER TABLE "events_blocks" DROP COLUMN IF EXISTS "image_zoom";
    ALTER TABLE "events_blocks" DROP COLUMN IF EXISTS "image_position_y";
    ALTER TABLE "events_blocks" DROP COLUMN IF EXISTS "image_position_x";

    ALTER TABLE "donate_blocks" DROP COLUMN IF EXISTS "image_zoom";
    ALTER TABLE "donate_blocks" DROP COLUMN IF EXISTS "image_position_y";
    ALTER TABLE "donate_blocks" DROP COLUMN IF EXISTS "image_position_x";

    ALTER TABLE "custom_pages_blocks" DROP COLUMN IF EXISTS "image_zoom";
    ALTER TABLE "custom_pages_blocks" DROP COLUMN IF EXISTS "image_position_y";
    ALTER TABLE "custom_pages_blocks" DROP COLUMN IF EXISTS "image_position_x";
  `)
}
