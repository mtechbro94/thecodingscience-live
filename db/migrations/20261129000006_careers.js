/** Careers & internships: openings and the applications against them. */

/** @param {import('knex').Knex} knex */
export async function up(knex) {
  await knex.raw(`
    CREATE TABLE internships (
      id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
      title text NOT NULL,
      description text,
      duration text,
      skills text[] NOT NULL DEFAULT '{}',
      category internship_category NOT NULL DEFAULT 'industrial',
      external_form_url text,
      is_active boolean NOT NULL DEFAULT true,
      created_at timestamptz NOT NULL DEFAULT now(),
      updated_at timestamptz NOT NULL DEFAULT now()
    );
    CREATE TRIGGER internships_updated_at BEFORE UPDATE ON internships FOR EACH ROW EXECUTE FUNCTION set_updated_at();

    CREATE TABLE internship_applications (
      id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
      internship_id bigint REFERENCES internships(id) ON DELETE SET NULL,
      user_id bigint REFERENCES users(id) ON DELETE SET NULL,
      name text NOT NULL,
      email citext NOT NULL,
      phone text,
      college text,
      year text,
      skills text,
      github text,
      linkedin text,
      resume_media_id bigint REFERENCES media(id) ON DELETE SET NULL,
      cover_letter text,
      status application_status NOT NULL DEFAULT 'new',
      created_at timestamptz NOT NULL DEFAULT now()
    );
    CREATE INDEX internship_applications_status_idx ON internship_applications (status, created_at DESC);

    CREATE TABLE trainer_positions (
      id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
      title text NOT NULL,
      description text,
      expertise_required text,
      min_experience integer,
      location text,
      employment_type text,
      stipend_info text,
      application_url text,
      is_active boolean NOT NULL DEFAULT true,
      created_at timestamptz NOT NULL DEFAULT now(),
      updated_at timestamptz NOT NULL DEFAULT now()
    );
    CREATE TRIGGER trainer_positions_updated_at BEFORE UPDATE ON trainer_positions FOR EACH ROW EXECUTE FUNCTION set_updated_at();

    CREATE TABLE trainer_applications (
      id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
      position_id bigint REFERENCES trainer_positions(id) ON DELETE SET NULL,
      name text NOT NULL,
      email citext NOT NULL,
      phone text,
      experience_years integer,
      education text,
      expertise text,
      portfolio_url text,
      resume_media_id bigint REFERENCES media(id) ON DELETE SET NULL,
      status application_status NOT NULL DEFAULT 'new',
      created_at timestamptz NOT NULL DEFAULT now()
    );
    CREATE INDEX trainer_applications_status_idx ON trainer_applications (status, created_at DESC);
  `);
}

/** @param {import('knex').Knex} knex */
export async function down(knex) {
  await knex.raw(`DROP TABLE IF EXISTS trainer_applications, trainer_positions, internship_applications, internships;`);
}
