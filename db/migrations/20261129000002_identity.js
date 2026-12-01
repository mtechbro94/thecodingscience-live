/** users, trainer_profiles, media, otp_codes, password_resets, audit_log. */
/** @param {import('knex').Knex} knex */
export async function up(knex) {
  await knex.raw(`
    CREATE TABLE users (
      id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
      email citext NOT NULL UNIQUE,
      name text NOT NULL,
      phone text,
      role user_role NOT NULL DEFAULT 'student',
      status user_status NOT NULL DEFAULT 'active',
      password_hash text,
      google_sub text UNIQUE,
      avatar_media_id bigint,
      locale text NOT NULL DEFAULT 'en',
      last_login_at timestamptz,
      legacy_id integer UNIQUE,
      created_at timestamptz NOT NULL DEFAULT now(),
      updated_at timestamptz NOT NULL DEFAULT now(),
      CONSTRAINT users_login_method CHECK (password_hash IS NOT NULL OR google_sub IS NOT NULL OR role = 'student')
    );
    CREATE TRIGGER users_updated_at BEFORE UPDATE ON users FOR EACH ROW EXECUTE FUNCTION set_updated_at();

    CREATE TABLE media (
      id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
      storage_key text NOT NULL UNIQUE,
      url text NOT NULL,
      mime text NOT NULL,
      size integer NOT NULL CHECK (size >= 0),
      width integer,
      height integer,
      alt text,
      is_private boolean NOT NULL DEFAULT false,
      uploaded_by bigint REFERENCES users(id) ON DELETE SET NULL,
      created_at timestamptz NOT NULL DEFAULT now()
    );
    ALTER TABLE users ADD CONSTRAINT users_avatar_fk FOREIGN KEY (avatar_media_id) REFERENCES media(id) ON DELETE SET NULL;

    CREATE TABLE trainer_profiles (
      user_id bigint PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
      education text,
      expertise text[] NOT NULL DEFAULT '{}',
      experience_years integer CHECK (experience_years >= 0),
      bio text,
      is_approved boolean NOT NULL DEFAULT false,
      updated_at timestamptz NOT NULL DEFAULT now()
    );
    CREATE TRIGGER trainer_profiles_updated_at BEFORE UPDATE ON trainer_profiles FOR EACH ROW EXECUTE FUNCTION set_updated_at();

    CREATE TABLE otp_codes (
      id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
      user_id bigint NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      email citext NOT NULL,
      code_hash text NOT NULL,
      purpose text NOT NULL DEFAULT 'trainer_login',
      attempts integer NOT NULL DEFAULT 0,
      expires_at timestamptz NOT NULL,
      used_at timestamptz,
      created_at timestamptz NOT NULL DEFAULT now()
    );
    CREATE INDEX otp_codes_user_idx ON otp_codes (user_id, purpose) WHERE used_at IS NULL;

    CREATE TABLE password_resets (
      id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
      user_id bigint NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      token_hash text NOT NULL UNIQUE,
      expires_at timestamptz NOT NULL,
      used_at timestamptz,
      created_at timestamptz NOT NULL DEFAULT now()
    );

    CREATE TABLE audit_log (
      id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
      actor_id bigint REFERENCES users(id) ON DELETE SET NULL,
      action text NOT NULL,
      entity text NOT NULL,
      entity_id bigint,
      diff jsonb,
      at timestamptz NOT NULL DEFAULT now()
    );
    CREATE INDEX audit_log_entity_idx ON audit_log (entity, entity_id);
    CREATE INDEX audit_log_at_idx ON audit_log (at DESC);
  `);
}

/** @param {import('knex').Knex} knex */
export async function down(knex) {
  await knex.raw(`
    DROP TABLE IF EXISTS audit_log, password_resets, otp_codes, trainer_profiles;
    ALTER TABLE users DROP CONSTRAINT IF EXISTS users_avatar_fk;
    DROP TABLE IF EXISTS media, users;
  `);
}
