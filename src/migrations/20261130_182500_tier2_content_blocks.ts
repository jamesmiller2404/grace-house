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
  for (const name of BLOCK_TABLES) {
    await db.execute(
      sql.raw(`
        ALTER TYPE "public"."enum_${name}_type" ADD VALUE IF NOT EXISTS 'ImageText';
        ALTER TYPE "public"."enum_${name}_type" ADD VALUE IF NOT EXISTS 'Callout';
        ALTER TYPE "public"."enum_${name}_type" ADD VALUE IF NOT EXISTS 'Button';
        ALTER TYPE "public"."enum_${name}_type" ADD VALUE IF NOT EXISTS 'Spacer';

        DO $$ BEGIN
          CREATE TYPE "public"."enum_${name}_button_style" AS ENUM('primary', 'secondary', 'outline');
        EXCEPTION WHEN duplicate_object THEN null;
        END $$;

        DO $$ BEGIN
          CREATE TYPE "public"."enum_${name}_callout_style" AS ENUM('quote', 'card');
        EXCEPTION WHEN duplicate_object THEN null;
        END $$;

        DO $$ BEGIN
          CREATE TYPE "public"."enum_${name}_image_side" AS ENUM('left', 'right');
        EXCEPTION WHEN duplicate_object THEN null;
        END $$;

        DO $$ BEGIN
          CREATE TYPE "public"."enum_${name}_spacer_size" AS ENUM('small', 'medium', 'large');
        EXCEPTION WHEN duplicate_object THEN null;
        END $$;

        ALTER TABLE "${name}"
          ADD COLUMN IF NOT EXISTS "button_label" varchar;
        ALTER TABLE "${name}"
          ADD COLUMN IF NOT EXISTS "button_url" varchar;
        ALTER TABLE "${name}"
          ADD COLUMN IF NOT EXISTS "button_style" "enum_${name}_button_style" DEFAULT 'primary';
        ALTER TABLE "${name}"
          ADD COLUMN IF NOT EXISTS "button_new_tab" boolean DEFAULT false;
        ALTER TABLE "${name}"
          ADD COLUMN IF NOT EXISTS "callout_attribution" varchar;
        ALTER TABLE "${name}"
          ADD COLUMN IF NOT EXISTS "callout_style" "enum_${name}_callout_style" DEFAULT 'quote';
        ALTER TABLE "${name}"
          ADD COLUMN IF NOT EXISTS "image_side" "enum_${name}_image_side" DEFAULT 'left';
        ALTER TABLE "${name}"
          ADD COLUMN IF NOT EXISTS "spacer_size" "enum_${name}_spacer_size" DEFAULT 'medium';
      `),
    )
  }
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  for (const name of [...BLOCK_TABLES].reverse()) {
    await db.execute(
      sql.raw(`
        ALTER TABLE "${name}" DROP COLUMN IF EXISTS "spacer_size";
        ALTER TABLE "${name}" DROP COLUMN IF EXISTS "image_side";
        ALTER TABLE "${name}" DROP COLUMN IF EXISTS "callout_style";
        ALTER TABLE "${name}" DROP COLUMN IF EXISTS "callout_attribution";
        ALTER TABLE "${name}" DROP COLUMN IF EXISTS "button_new_tab";
        ALTER TABLE "${name}" DROP COLUMN IF EXISTS "button_style";
        ALTER TABLE "${name}" DROP COLUMN IF EXISTS "button_url";
        ALTER TABLE "${name}" DROP COLUMN IF EXISTS "button_label";

        DROP TYPE IF EXISTS "public"."enum_${name}_spacer_size";
        DROP TYPE IF EXISTS "public"."enum_${name}_image_side";
        DROP TYPE IF EXISTS "public"."enum_${name}_callout_style";
        DROP TYPE IF EXISTS "public"."enum_${name}_button_style";
      `),
    )
  }
}
