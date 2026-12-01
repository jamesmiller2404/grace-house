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
    await db.execute(
      sql.raw(`
        ALTER TABLE "${table}"
          ADD COLUMN IF NOT EXISTS "${colPrefix}margin_y" numeric DEFAULT 0;
        ALTER TABLE "${table}"
          ADD COLUMN IF NOT EXISTS "${colPrefix}margin_x" numeric DEFAULT 0;
      `),
    )
  }
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  for (const { table, prefix } of [...SURFACE_TARGETS].reverse()) {
    const colPrefix = `${prefix}content_surface_`
    await db.execute(
      sql.raw(`
        ALTER TABLE "${table}" DROP COLUMN IF EXISTS "${colPrefix}margin_x";
        ALTER TABLE "${table}" DROP COLUMN IF EXISTS "${colPrefix}margin_y";
      `),
    )
  }
}
