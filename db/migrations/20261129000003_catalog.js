/** courses (+ modules, recordings, resources, reviews), career tracks, combo programs. */
/** @param {import('knex').Knex} knex */
export async function up(knex) {
  await knex.raw(`
    CREATE TABLE courses (
      id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
      slug text NOT NULL UNIQUE,
      title text NOT NULL,
      summary text,
      description_md text,
      duration text,
      level course_level NOT NULL DEFAULT 'all',
      price_paise integer NOT NULL CHECK (price_paise >= 0),
      cover_media_id bigint REFERENCES media(id) ON DELETE SET NULL,
      trainer_id bigint REFERENCES users(id) ON DELETE SET NULL,
      status publish_status NOT NULL DEFAULT 'draft',
      featured boolean NOT NULL DEFAULT false,
      legacy_id integer UNIQUE,
      search tsvector GENERATED ALWAYS AS (
        setweight(to_tsvector('english', coalesce(title, '')), 'A') ||
        setweight(to_tsvector('english', coalesce(summary, '')), 'B') ||
        setweight(to_tsvector('english', coalesce(description_md, '')), 'C')
      ) STORED,
      created_at timestamptz NOT NULL DEFAULT now(),
      updated_at timestamptz NOT NULL DEFAULT now()
    );
    CREATE INDEX courses_search_idx ON courses USING gin (search);
    CREATE INDEX courses_title_trgm_idx ON courses USING gin (title gin_trgm_ops);
    CREATE INDEX courses_trainer_idx ON courses (trainer_id);
    CREATE TRIGGER courses_updated_at BEFORE UPDATE ON courses FOR EACH ROW EXECUTE FUNCTION set_updated_at();

    CREATE TABLE course_modules (
      id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
      course_id bigint NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
      position integer NOT NULL DEFAULT 0,
      title text NOT NULL,
      lessons jsonb NOT NULL DEFAULT '[]'
    );
    CREATE INDEX course_modules_course_idx ON course_modules (course_id, position);

    CREATE TABLE course_recordings (
      id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
      course_id bigint NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
      title text NOT NULL,
      url text NOT NULL,
      provider text NOT NULL DEFAULT 'youtube',
      position integer NOT NULL DEFAULT 0,
      created_by bigint REFERENCES users(id) ON DELETE SET NULL,
      created_at timestamptz NOT NULL DEFAULT now()
    );
    CREATE INDEX course_recordings_course_idx ON course_recordings (course_id, position);

    CREATE TABLE course_resources (
      id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
      course_id bigint NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
      title text NOT NULL,
      media_id bigint REFERENCES media(id) ON DELETE SET NULL,
      url text,
      file_type text,
      created_by bigint REFERENCES users(id) ON DELETE SET NULL,
      created_at timestamptz NOT NULL DEFAULT now(),
      CONSTRAINT course_resources_target CHECK (media_id IS NOT NULL OR url IS NOT NULL)
    );
    CREATE INDEX course_resources_course_idx ON course_resources (course_id);

    CREATE TABLE course_reviews (
      id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
      course_id bigint NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
      user_id bigint NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      rating smallint NOT NULL CHECK (rating BETWEEN 1 AND 5),
      body text,
      status review_status NOT NULL DEFAULT 'pending',
      created_at timestamptz NOT NULL DEFAULT now(),
      UNIQUE (course_id, user_id)
    );

    CREATE TABLE career_tracks (
      id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
      slug text NOT NULL UNIQUE,
      name text NOT NULL,
      summary text,
      description text,
      duration text,
      price_paise integer NOT NULL CHECK (price_paise >= 0),
      original_price_paise integer CHECK (original_price_paise >= 0),
      badge text,
      outcomes text[] NOT NULL DEFAULT '{}',
      requirements text[] NOT NULL DEFAULT '{}',
      cover_media_id bigint REFERENCES media(id) ON DELETE SET NULL,
      is_featured boolean NOT NULL DEFAULT false,
      status publish_status NOT NULL DEFAULT 'draft',
      sort_order integer NOT NULL DEFAULT 0,
      search tsvector GENERATED ALWAYS AS (
        setweight(to_tsvector('english', coalesce(name, '')), 'A') ||
        setweight(to_tsvector('english', coalesce(summary, '')), 'B') ||
        setweight(to_tsvector('english', coalesce(description, '')), 'C')
      ) STORED,
      created_at timestamptz NOT NULL DEFAULT now(),
      updated_at timestamptz NOT NULL DEFAULT now()
    );
    CREATE INDEX career_tracks_search_idx ON career_tracks USING gin (search);
    CREATE TRIGGER career_tracks_updated_at BEFORE UPDATE ON career_tracks FOR EACH ROW EXECUTE FUNCTION set_updated_at();

    CREATE TABLE career_track_courses (
      track_id bigint NOT NULL REFERENCES career_tracks(id) ON DELETE CASCADE,
      course_id bigint NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
      position integer NOT NULL DEFAULT 0,
      is_required boolean NOT NULL DEFAULT true,
      PRIMARY KEY (track_id, course_id)
    );

    CREATE TABLE combo_programs (
      id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
      slug text NOT NULL UNIQUE,
      name text NOT NULL,
      description text,
      price_paise integer NOT NULL CHECK (price_paise >= 0),
      original_price_paise integer CHECK (original_price_paise >= 0),
      badge text,
      status publish_status NOT NULL DEFAULT 'draft',
      sort_order integer NOT NULL DEFAULT 0,
      created_at timestamptz NOT NULL DEFAULT now(),
      updated_at timestamptz NOT NULL DEFAULT now()
    );
    CREATE TRIGGER combo_programs_updated_at BEFORE UPDATE ON combo_programs FOR EACH ROW EXECUTE FUNCTION set_updated_at();

    CREATE TABLE combo_program_courses (
      program_id bigint NOT NULL REFERENCES combo_programs(id) ON DELETE CASCADE,
      course_id bigint NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
      position integer NOT NULL DEFAULT 0,
      PRIMARY KEY (program_id, course_id)
    );
  `);
}

/** @param {import('knex').Knex} knex */
export async function down(knex) {
  await knex.raw(`
    DROP TABLE IF EXISTS combo_program_courses, combo_programs, career_track_courses, career_tracks,
      course_reviews, course_resources, course_recordings, course_modules, courses;
  `);
}
