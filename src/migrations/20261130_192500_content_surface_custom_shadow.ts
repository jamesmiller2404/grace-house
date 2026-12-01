import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

const SURFACE_TARGETS = [
  { table: 'mission_page', prefix: '' },
  { table: 'custom_pages', prefix: '' },
  { table: 'feeding_the_streets', prefix: '' },
  { table: 'intro', prefix: '' },
  { table: 'donate', prefix: '' },
  { table: 'stories', prefix: '' },
  { table: '_stories_v', prefix: 'version_' },
] as const

export async function up({ db }: MigrateUpArgs): Promise<void> {
  for (const { table, prefix } of SURFACE_TARGETS) {
    const colPrefix = `${prefix}content_surface_`
    const enumName = `enum_${table}_${colPrefix}shadow`

    await db.execute(
      sql.raw(`
        ALTER TYPE "public"."${enumName}" ADD VALUE IF NOT EXISTS 'custom';

        ALTER TABLE "${table}"
          ADD COLUMN IF NOT EXISTS "${colPrefix}shadow_color" varchar DEFAULT '#18121e';
        ALTER TABLE "${table}"
          ADD COLUMN IF NOT EXISTS "${colPrefix}shadow_opacity" numeric DEFAULT 32;
        ALTER TABLE "${table}"
          ADD COLUMN IF NOT EXISTS "${colPrefix}shadow_distance" numeric DEFAULT 12;
        ALTER TABLE "${table}"
          ADD COLUMN IF NOT EXISTS "${colPrefix}shadow_angle" numeric DEFAULT 90;
        ALTER TABLE "${table}"
          ADD COLUMN IF NOT EXISTS "${colPrefix}shadow_blur" numeric DEFAULT 28;
        ALTER TABLE "${table}"
          ADD COLUMN IF NOT EXISTS "${colPrefix}shadow_spread" numeric DEFAULT 0;
      `),
    )
  }
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  for (const { table, prefix } of [...SURFACE_TARGETS].reverse()) {
    const colPrefix = `${prefix}content_surface_`

    await db.execute(
      sql.raw(`
        ALTER TABLE "${table}" DROP COLUMN IF EXISTS "${colPrefix}shadow_spread";
        ALTER TABLE "${table}" DROP COLUMN IF EXISTS "${colPrefix}shadow_blur";
        ALTER TABLE "${table}" DROP COLUMN IF EXISTS "${colPrefix}shadow_angle";
        ALTER TABLE "${table}" DROP COLUMN IF EXISTS "${colPrefix}shadow_distance";
        ALTER TABLE "${table}" DROP COLUMN IF EXISTS "${colPrefix}shadow_opacity";
        ALTER TABLE "${table}" DROP COLUMN IF EXISTS "${colPrefix}shadow_color";
      `),
    )
  }
}
