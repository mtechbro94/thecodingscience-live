/** Monthly 2-hour public workshops and poster showcases. */

/** @param {import('knex').Knex} knex */
export async function up(knex) {
  await knex.raw(`
    CREATE TABLE workshops (
      id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
      title text NOT NULL,
      description text,
      poster_media_id bigint REFERENCES media(id) ON DELETE SET NULL,
      event_date text,
      time_slot text,
      mode text NOT NULL DEFAULT 'Live Online + Hybrid (J&K)',
      fee_label text NOT NULL DEFAULT 'Free',
      registration_url text,
      is_active boolean NOT NULL DEFAULT true,
      sort_order integer NOT NULL DEFAULT 0,
      created_at timestamptz NOT NULL DEFAULT now(),
      updated_at timestamptz NOT NULL DEFAULT now()
    );
    CREATE INDEX workshops_active_idx ON workshops (is_active, sort_order, created_at DESC);
    CREATE TRIGGER workshops_updated_at BEFORE UPDATE ON workshops FOR EACH ROW EXECUTE FUNCTION set_updated_at();
  `);
}

/** @param {import('knex').Knex} knex */
export async function down(knex) {
  await knex.raw(`DROP TABLE IF EXISTS workshops;`);
}
