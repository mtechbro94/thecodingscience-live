/**
 * Demo-lead pipeline: demo-class requests (and leads added by hand) move through
 * new → contacted → demo_scheduled → demo_done → enrolled | lost, with a timeline of notes and stage moves.
 * Existing demo requests move here from contact_messages.
 */

/** @param {import('knex').Knex} knex */
export async function up(knex) {
  await knex.raw(`
    CREATE TABLE leads (
      id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
      source text NOT NULL DEFAULT 'demo_form' CHECK (source IN ('demo_form', 'phone', 'whatsapp', 'walk_in', 'referral', 'other')),
      course_id bigint REFERENCES courses(id) ON DELETE SET NULL,
      name text NOT NULL,
      email citext,
      phone text,
      preferred_time text,
      message text,
      stage text NOT NULL DEFAULT 'new' CHECK (stage IN ('new', 'contacted', 'demo_scheduled', 'demo_done', 'enrolled', 'lost')),
      demo_at timestamptz,
      follow_up_at timestamptz,
      assigned_to bigint REFERENCES users(id) ON DELETE SET NULL,
      lost_reason text,
      user_id bigint REFERENCES users(id) ON DELETE SET NULL,
      enrolled_at timestamptz,
      stage_changed_at timestamptz NOT NULL DEFAULT now(),
      created_at timestamptz NOT NULL DEFAULT now(),
      updated_at timestamptz NOT NULL DEFAULT now(),
      CONSTRAINT leads_contact CHECK (email IS NOT NULL OR phone IS NOT NULL)
    );
    CREATE INDEX leads_stage_idx ON leads (stage, created_at DESC);
    CREATE INDEX leads_email_idx ON leads (email) WHERE email IS NOT NULL;
    CREATE INDEX leads_follow_up_idx ON leads (follow_up_at) WHERE stage NOT IN ('enrolled', 'lost');
    CREATE TRIGGER leads_updated_at BEFORE UPDATE ON leads FOR EACH ROW EXECUTE FUNCTION set_updated_at();

    CREATE TABLE lead_activities (
      id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
      lead_id bigint NOT NULL REFERENCES leads(id) ON DELETE CASCADE,
      actor_id bigint REFERENCES users(id) ON DELETE SET NULL,
      kind text NOT NULL CHECK (kind IN ('created', 'note', 'stage', 'update')),
      body text,
      from_stage text,
      to_stage text,
      created_at timestamptz NOT NULL DEFAULT now()
    );
    CREATE INDEX lead_activities_lead_idx ON lead_activities (lead_id, created_at DESC);

    WITH moved AS (
      INSERT INTO leads (source, course_id, name, email, phone, preferred_time, message, stage, stage_changed_at, created_at, updated_at)
      SELECT 'demo_form', course_id, name, email, phone, preferred_time, NULLIF(message, '(no message)'),
             CASE WHEN status = 'replied' THEN 'contacted' ELSE 'new' END, created_at, created_at, created_at
      FROM contact_messages WHERE kind = 'demo'
      RETURNING id, created_at
    )
    INSERT INTO lead_activities (lead_id, kind, body, created_at) SELECT id, 'created', 'Free demo class request', created_at FROM moved;
    DELETE FROM contact_messages WHERE kind = 'demo';
  `);
}

/** @param {import('knex').Knex} knex */
export async function down(knex) {
  await knex.raw(`
    INSERT INTO contact_messages (kind, course_id, name, email, phone, preferred_time, subject, message, status, created_at)
    SELECT 'demo', l.course_id, l.name, COALESCE(l.email, 'unknown@invalid'), l.phone, l.preferred_time,
           'Free demo class: ' || COALESCE(c.title, 'course'), COALESCE(l.message, '(no message)'),
           (CASE WHEN l.stage = 'new' THEN 'new' ELSE 'replied' END)::message_status, l.created_at
    FROM leads l LEFT JOIN courses c ON c.id = l.course_id WHERE l.source = 'demo_form';
    DROP TABLE lead_activities;
    DROP TABLE leads;
  `);
}
