import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

const SURFACE_TARGETS = [
  { table: 'mission_page', prefix: '', includeHeading: true },
  { table: 'custom_pages', prefix: '', includeHeading: true },
  { table: 'feeding_the_streets', prefix: '', includeHeading: true },
  { table: 'intro', prefix: '', includeHeading: true },
  { table: 'donate', prefix: '', includeHeading: false },
  { table: 'stories', prefix: '', includeHeading: false },
  { table: '_stories_v', prefix: 'version_', includeHeading: false },
] as const

export async function up({ db }: MigrateUpArgs): Promise<void> {
  for (const { table, prefix, includeHeading } of SURFACE_TARGETS) {
    const colPrefix = `${prefix}content_surface_`
    const enumPrefix = `enum_${table}_${colPrefix}`

    await db.execute(
      sql.raw(`
        DO $$ BEGIN
          CREATE TYPE "public"."${enumPrefix}background" AS ENUM('white', 'cream', 'sand', 'custom');
        EXCEPTION WHEN duplicate_object THEN null;
        END $$;

        DO $$ BEGIN
          CREATE TYPE "public"."${enumPrefix}border_radius" AS ENUM('none', 'sm', 'md', 'lg');
        EXCEPTION WHEN duplicate_object THEN null;
        END $$;

        DO $$ BEGIN
          CREATE TYPE "public"."${enumPrefix}shadow" AS ENUM('none', 'sm', 'md', 'lg');
        EXCEPTION WHEN duplicate_object THEN null;
        END $$;

        DO $$ BEGIN
          CREATE TYPE "public"."${enumPrefix}border" AS ENUM('none', 'subtle', 'gold');
        EXCEPTION WHEN duplicate_object THEN null;
        END $$;

        DO $$ BEGIN
          CREATE TYPE "public"."${enumPrefix}padding" AS ENUM('compact', 'normal', 'spacious');
        EXCEPTION WHEN duplicate_object THEN null;
        END $$;

        DO $$ BEGIN
          CREATE TYPE "public"."${enumPrefix}width" AS ENUM('narrow', 'standard', 'full');
        EXCEPTION WHEN duplicate_object THEN null;
        END $$;

        ALTER TABLE "${table}"
          ADD COLUMN IF NOT EXISTS "${colPrefix}enabled" boolean DEFAULT false;
        ${
          includeHeading
            ? `ALTER TABLE "${table}" ADD COLUMN IF NOT EXISTS "${colPrefix}include_heading" boolean DEFAULT false;`
            : ''
        }
        ALTER TABLE "${table}"
          ADD COLUMN IF NOT EXISTS "${colPrefix}background" "${enumPrefix}background" DEFAULT 'white';
        ALTER TABLE "${table}"
          ADD COLUMN IF NOT EXISTS "${colPrefix}custom_color" varchar DEFAULT '#ffffff';
        ALTER TABLE "${table}"
          ADD COLUMN IF NOT EXISTS "${colPrefix}border_radius" "${enumPrefix}border_radius" DEFAULT 'md';
        ALTER TABLE "${table}"
          ADD COLUMN IF NOT EXISTS "${colPrefix}shadow" "${enumPrefix}shadow" DEFAULT 'md';
        ALTER TABLE "${table}"
          ADD COLUMN IF NOT EXISTS "${colPrefix}border" "${enumPrefix}border" DEFAULT 'subtle';
        ALTER TABLE "${table}"
          ADD COLUMN IF NOT EXISTS "${colPrefix}padding" "${enumPrefix}padding" DEFAULT 'normal';
        ALTER TABLE "${table}"
          ADD COLUMN IF NOT EXISTS "${colPrefix}width" "${enumPrefix}width" DEFAULT 'full';
      `),
    )
  }
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  for (const { table, prefix, includeHeading } of [...SURFACE_TARGETS].reverse()) {
    const colPrefix = `${prefix}content_surface_`
    const enumPrefix = `enum_${table}_${colPrefix}`

    await db.execute(
      sql.raw(`
        ALTER TABLE "${table}" DROP COLUMN IF EXISTS "${colPrefix}width";
        ALTER TABLE "${table}" DROP COLUMN IF EXISTS "${colPrefix}padding";
        ALTER TABLE "${table}" DROP COLUMN IF EXISTS "${colPrefix}border";
        ALTER TABLE "${table}" DROP COLUMN IF EXISTS "${colPrefix}shadow";
        ALTER TABLE "${table}" DROP COLUMN IF EXISTS "${colPrefix}border_radius";
        ALTER TABLE "${table}" DROP COLUMN IF EXISTS "${colPrefix}custom_color";
        ALTER TABLE "${table}" DROP COLUMN IF EXISTS "${colPrefix}background";
        ${
          includeHeading
            ? `ALTER TABLE "${table}" DROP COLUMN IF EXISTS "${colPrefix}include_heading";`
            : ''
        }
        ALTER TABLE "${table}" DROP COLUMN IF EXISTS "${colPrefix}enabled";

        DROP TYPE IF EXISTS "public"."${enumPrefix}width";
        DROP TYPE IF EXISTS "public"."${enumPrefix}padding";
        DROP TYPE IF EXISTS "public"."${enumPrefix}border";
        DROP TYPE IF EXISTS "public"."${enumPrefix}shadow";
        DROP TYPE IF EXISTS "public"."${enumPrefix}border_radius";
        DROP TYPE IF EXISTS "public"."${enumPrefix}background";
      `),
    )
  }
}
