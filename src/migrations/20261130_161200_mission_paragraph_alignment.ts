import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    DO $$ BEGIN
      CREATE TYPE "public"."enum_mission_page_blocks_text_align" AS ENUM('left', 'justify', 'right');
    EXCEPTION
      WHEN duplicate_object THEN null;
    END $$;

    DO $$ BEGIN
      CREATE TYPE "public"."enum_mission_page_blocks_block_align" AS ENUM('left', 'center', 'right');
    EXCEPTION
      WHEN duplicate_object THEN null;
    END $$;

    ALTER TABLE "mission_page_blocks"
      ADD COLUMN IF NOT EXISTS "text_align" "enum_mission_page_blocks_text_align" DEFAULT 'left';

    ALTER TABLE "mission_page_blocks"
      ADD COLUMN IF NOT EXISTS "block_align" "enum_mission_page_blocks_block_align" DEFAULT 'left';
  `)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "mission_page_blocks" DROP COLUMN IF EXISTS "block_align";
    ALTER TABLE "mission_page_blocks" DROP COLUMN IF EXISTS "text_align";
    DROP TYPE IF EXISTS "public"."enum_mission_page_blocks_block_align";
    DROP TYPE IF EXISTS "public"."enum_mission_page_blocks_text_align";
  `)
}
