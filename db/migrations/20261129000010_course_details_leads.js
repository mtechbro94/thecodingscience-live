/**
 * Fuller course pages (outcomes, prerequisites, tools, projects, batch schedule, certificate, FAQ)
 * and demo-class requests, which land in the contact inbox tagged with their course.
 */

/** @param {import('knex').Knex} knex */
export async function up(knex) {
  await knex.raw(`
    ALTER TABLE courses
      ADD COLUMN outcomes text[] NOT NULL DEFAULT '{}',
      ADD COLUMN prerequisites text[] NOT NULL DEFAULT '{}',
      ADD COLUMN tools text[] NOT NULL DEFAULT '{}',
      ADD COLUMN projects text[] NOT NULL DEFAULT '{}',
      ADD COLUMN mode text NOT NULL DEFAULT 'online' CHECK (mode IN ('online', 'offline', 'hybrid')),
      ADD COLUMN schedule text,
      ADD COLUMN next_batch_at timestamptz,
      ADD COLUMN seats_left integer CHECK (seats_left >= 0),
      ADD COLUMN certificate boolean NOT NULL DEFAULT true,
      ADD COLUMN faq_md text;

    ALTER TABLE contact_messages
      ADD COLUMN kind text NOT NULL DEFAULT 'contact' CHECK (kind IN ('contact', 'demo')),
      ADD COLUMN course_id bigint REFERENCES courses(id) ON DELETE SET NULL,
      ADD COLUMN preferred_time text;
    CREATE INDEX contact_messages_kind_idx ON contact_messages (kind, created_at DESC);
  `);
}

/** @param {import('knex').Knex} knex */
export async function down(knex) {
  await knex.raw(`
    ALTER TABLE contact_messages DROP COLUMN preferred_time, DROP COLUMN course_id, DROP COLUMN kind;
    ALTER TABLE courses DROP COLUMN faq_md, DROP COLUMN certificate, DROP COLUMN seats_left, DROP COLUMN next_batch_at,
      DROP COLUMN schedule, DROP COLUMN mode, DROP COLUMN projects, DROP COLUMN tools, DROP COLUMN prerequisites, DROP COLUMN outcomes;
  `);
}
