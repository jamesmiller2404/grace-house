import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    DO $$ BEGIN
      CREATE TYPE "public"."enum_mission_page_title_alignment" AS ENUM('left', 'center', 'right');
    EXCEPTION
      WHEN duplicate_object THEN null;
    END $$;

    ALTER TABLE "mission_page"
      ADD COLUMN IF NOT EXISTS "title_alignment" "enum_mission_page_title_alignment" DEFAULT 'center';

    ALTER TABLE "mission_page_blocks"
      ADD COLUMN IF NOT EXISTS "drop_cap" boolean DEFAULT false;
  `)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "mission_page_blocks" DROP COLUMN IF EXISTS "drop_cap";
    ALTER TABLE "mission_page" DROP COLUMN IF EXISTS "title_alignment";
    DROP TYPE IF EXISTS "public"."enum_mission_page_title_alignment";
  `)
}
