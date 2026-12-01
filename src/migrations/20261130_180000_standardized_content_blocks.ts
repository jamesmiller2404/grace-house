import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

const BLOCK_TABLES = [
  { name: 'custom_pages_blocks', defaultBlockAlign: 'left' },
  { name: 'donate_blocks', defaultBlockAlign: 'left' },
  { name: 'events_blocks', defaultBlockAlign: 'left' },
  { name: 'feeding_the_streets_blocks', defaultBlockAlign: 'left' },
  { name: 'intro_blocks', defaultBlockAlign: 'left' },
  { name: 'mission_page_blocks', defaultBlockAlign: 'left' },
  { name: 'stories_body', defaultBlockAlign: 'center' },
  { name: '_stories_v_version_body', defaultBlockAlign: 'center' },
] as const

export async function up({ db }: MigrateUpArgs): Promise<void> {
  for (const { name, defaultBlockAlign } of BLOCK_TABLES) {
    await db.execute(
      sql.raw(`
        DO $$ BEGIN
          CREATE TYPE "public"."enum_${name}_text_align" AS ENUM('left', 'justify', 'right');
        EXCEPTION WHEN duplicate_object THEN null;
        END $$;

        DO $$ BEGIN
          CREATE TYPE "public"."enum_${name}_block_align" AS ENUM('left', 'center', 'right');
        EXCEPTION WHEN duplicate_object THEN null;
        END $$;

        DO $$ BEGIN
          CREATE TYPE "public"."enum_${name}_text_width" AS ENUM('narrow', 'standard', 'wide');
        EXCEPTION WHEN duplicate_object THEN null;
        END $$;

        DO $$ BEGIN
          CREATE TYPE "public"."enum_${name}_heading_size" AS ENUM('large', 'medium', 'small');
        EXCEPTION WHEN duplicate_object THEN null;
        END $$;

        DO $$ BEGIN
          CREATE TYPE "public"."enum_${name}_media_size" AS ENUM('small', 'medium', 'large', 'full');
        EXCEPTION WHEN duplicate_object THEN null;
        END $$;

        ALTER TABLE "${name}"
          ADD COLUMN IF NOT EXISTS "drop_cap" boolean DEFAULT false;
        ALTER TABLE "${name}"
          ADD COLUMN IF NOT EXISTS "show_border" boolean DEFAULT true;
        ALTER TABLE "${name}"
          ADD COLUMN IF NOT EXISTS "text_align" "enum_${name}_text_align" DEFAULT 'left';
        ALTER TABLE "${name}"
          ADD COLUMN IF NOT EXISTS "block_align" "enum_${name}_block_align" DEFAULT '${defaultBlockAlign}';
        ALTER TABLE "${name}"
          ADD COLUMN IF NOT EXISTS "text_width" "enum_${name}_text_width" DEFAULT 'standard';
        ALTER TABLE "${name}"
          ADD COLUMN IF NOT EXISTS "heading_size" "enum_${name}_heading_size" DEFAULT 'medium';
        ALTER TABLE "${name}"
          ADD COLUMN IF NOT EXISTS "media_size" "enum_${name}_media_size" DEFAULT 'large';
      `),
    )
  }
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  for (const { name } of [...BLOCK_TABLES].reverse()) {
    await db.execute(
      sql.raw(`
        ALTER TABLE "${name}" DROP COLUMN IF EXISTS "media_size";
        ALTER TABLE "${name}" DROP COLUMN IF EXISTS "heading_size";
        ALTER TABLE "${name}" DROP COLUMN IF EXISTS "text_width";
        ALTER TABLE "${name}" DROP COLUMN IF EXISTS "show_border";
        DROP TYPE IF EXISTS "public"."enum_${name}_media_size";
        DROP TYPE IF EXISTS "public"."enum_${name}_heading_size";
        DROP TYPE IF EXISTS "public"."enum_${name}_text_width";
      `),
    )
    if (name !== 'mission_page_blocks') {
      await db.execute(
        sql.raw(`
          ALTER TABLE "${name}" DROP COLUMN IF EXISTS "block_align";
          ALTER TABLE "${name}" DROP COLUMN IF EXISTS "text_align";
          ALTER TABLE "${name}" DROP COLUMN IF EXISTS "drop_cap";
          DROP TYPE IF EXISTS "public"."enum_${name}_block_align";
          DROP TYPE IF EXISTS "public"."enum_${name}_text_align";
        `),
      )
    }
  }
}
