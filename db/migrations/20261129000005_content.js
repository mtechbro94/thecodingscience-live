/** Content & CMS: blogs, content_blocks, settings, translations, success_stories. */

/** @param {import('knex').Knex} knex */
export async function up(knex) {
  await knex.raw(`
    CREATE TABLE blogs (
      id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
      slug text NOT NULL UNIQUE,
      title text NOT NULL,
      excerpt text,
      content_md text NOT NULL DEFAULT '',
      cover_media_id bigint REFERENCES media(id) ON DELETE SET NULL,
      author_id bigint REFERENCES users(id) ON DELETE SET NULL,
      status blog_status NOT NULL DEFAULT 'draft',
      published_at timestamptz,
      legacy_id integer UNIQUE,
      search tsvector GENERATED ALWAYS AS (
        setweight(to_tsvector('english', coalesce(title, '')), 'A') ||
        setweight(to_tsvector('english', coalesce(excerpt, '')), 'B') ||
        setweight(to_tsvector('english', coalesce(content_md, '')), 'C')
      ) STORED,
      created_at timestamptz NOT NULL DEFAULT now(),
      updated_at timestamptz NOT NULL DEFAULT now()
    );
    CREATE INDEX blogs_search_idx ON blogs USING gin (search);
    CREATE INDEX blogs_published_idx ON blogs (published_at DESC) WHERE status = 'published';
    CREATE INDEX blogs_author_idx ON blogs (author_id);
    CREATE TRIGGER blogs_updated_at BEFORE UPDATE ON blogs FOR EACH ROW EXECUTE FUNCTION set_updated_at();

    CREATE TABLE content_blocks (
      page text NOT NULL,
      key text NOT NULL,
      locale text NOT NULL DEFAULT 'en',
      value jsonb NOT NULL,
      updated_by bigint REFERENCES users(id) ON DELETE SET NULL,
      updated_at timestamptz NOT NULL DEFAULT now(),
      PRIMARY KEY (page, key, locale)
    );
    CREATE TRIGGER content_blocks_updated_at BEFORE UPDATE ON content_blocks FOR EACH ROW EXECUTE FUNCTION set_updated_at();

    CREATE TABLE settings (
      key text PRIMARY KEY,
      value jsonb NOT NULL
    );

    CREATE TABLE translations (
      entity_type text NOT NULL,
      entity_id bigint NOT NULL,
      field text NOT NULL,
      locale text NOT NULL,
      value text NOT NULL,
      PRIMARY KEY (entity_type, entity_id, field, locale)
    );

    CREATE TABLE success_stories (
      id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
      name text NOT NULL,
      title text,
      body text NOT NULL,
      rating smallint CHECK (rating BETWEEN 1 AND 5),
      photo_media_id bigint REFERENCES media(id) ON DELETE SET NULL,
      is_active boolean NOT NULL DEFAULT true,
      sort_order integer NOT NULL DEFAULT 0,
      created_at timestamptz NOT NULL DEFAULT now()
    );
  `);
}

/** @param {import('knex').Knex} knex */
export async function down(knex) {
  await knex.raw(`DROP TABLE IF EXISTS success_stories, translations, settings, content_blocks, blogs;`);
}
