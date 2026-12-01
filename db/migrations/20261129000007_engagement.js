/** Engagement: contact inbox, newsletter, realtime notifications, analytics events. */

/** @param {import('knex').Knex} knex */
export async function up(knex) {
  await knex.raw(`
    CREATE TABLE contact_messages (
      id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
      name text NOT NULL,
      email citext NOT NULL,
      phone text,
      subject text,
      message text NOT NULL,
      status message_status NOT NULL DEFAULT 'new',
      created_at timestamptz NOT NULL DEFAULT now()
    );
    CREATE INDEX contact_messages_status_idx ON contact_messages (status, created_at DESC);

    CREATE TABLE newsletter_subscribers (
      id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
      email citext NOT NULL UNIQUE,
      status subscriber_status NOT NULL DEFAULT 'pending',
      confirm_token text UNIQUE,
      subscribed_at timestamptz NOT NULL DEFAULT now(),
      unsubscribed_at timestamptz
    );

    CREATE TABLE notifications (
      id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
      user_id bigint NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      type text NOT NULL,
      payload jsonb NOT NULL DEFAULT '{}',
      read_at timestamptz,
      created_at timestamptz NOT NULL DEFAULT now()
    );
    CREATE INDEX notifications_user_idx ON notifications (user_id, created_at DESC);
    CREATE INDEX notifications_unread_idx ON notifications (user_id) WHERE read_at IS NULL;

    -- Partitioned by month; a nightly job creates upcoming partitions. The default partition catches the rest.
    CREATE TABLE analytics_events (
      id bigint GENERATED ALWAYS AS IDENTITY,
      user_id bigint,
      anon_id text,
      name text NOT NULL,
      props jsonb NOT NULL DEFAULT '{}',
      path text,
      at timestamptz NOT NULL DEFAULT now(),
      PRIMARY KEY (id, at)
    ) PARTITION BY RANGE (at);
    CREATE TABLE analytics_events_default PARTITION OF analytics_events DEFAULT;
    CREATE INDEX analytics_events_name_at_idx ON analytics_events (name, at);
  `);
}

/** @param {import('knex').Knex} knex */
export async function down(knex) {
  await knex.raw(`DROP TABLE IF EXISTS analytics_events, notifications, newsletter_subscribers, contact_messages;`);
}
