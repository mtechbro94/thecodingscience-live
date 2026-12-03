/** Link public team cards to trainer user accounts, add unique profile slugs and a single-line specialization. */

/** @param {import('knex').Knex} knex */
export async function up(knex) {
  await knex.raw(`
    ALTER TABLE team_members
      ADD COLUMN user_id bigint UNIQUE REFERENCES users(id) ON DELETE SET NULL,
      ADD COLUMN slug text UNIQUE,
      ADD COLUMN specialization text;

    ALTER TABLE trainer_profiles
      ADD COLUMN specialization text;

    UPDATE team_members
    SET
      slug = trim(both '-' from lower(regexp_replace(name, '[^a-zA-Z0-9]+', '-', 'g'))) || '-' || id,
      specialization = COALESCE(NULLIF(specialization, ''), expertise[1])
    WHERE slug IS NULL;

    -- Prefer clean name-only slugs when unique (single-row pass in id order).
    DO $$
    DECLARE
      rec record;
      candidate text;
    BEGIN
      FOR rec IN SELECT id, name FROM team_members ORDER BY id LOOP
        candidate := trim(both '-' from lower(regexp_replace(rec.name, '[^a-zA-Z0-9]+', '-', 'g')));
        IF candidate <> '' AND NOT EXISTS (SELECT 1 FROM team_members WHERE slug = candidate AND id <> rec.id) THEN
          UPDATE team_members SET slug = candidate WHERE id = rec.id;
        END IF;
      END LOOP;
    END $$;

    ALTER TABLE team_members ALTER COLUMN slug SET NOT NULL;
  `);
}

/** @param {import('knex').Knex} knex */
export async function down(knex) {
  await knex.raw(`
    ALTER TABLE trainer_profiles DROP COLUMN IF EXISTS specialization;
    ALTER TABLE team_members
      DROP COLUMN IF EXISTS specialization,
      DROP COLUMN IF EXISTS slug,
      DROP COLUMN IF EXISTS user_id;
  `);
}
