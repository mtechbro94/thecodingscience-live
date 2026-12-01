/**
 * Commerce: the old overloaded enrollments table splits into orders → payments → enrollments.
 * All money is integer paise.
 */
/** @param {import('knex').Knex} knex */
export async function up(knex) {
  await knex.raw(`
    CREATE TABLE coupons (
      id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
      code citext NOT NULL UNIQUE,
      type coupon_type NOT NULL,
      value integer NOT NULL CHECK (value > 0),
      min_purchase_paise integer NOT NULL DEFAULT 0,
      max_uses integer CHECK (max_uses > 0),
      valid_from timestamptz,
      valid_until timestamptz,
      is_active boolean NOT NULL DEFAULT true,
      applies_to jsonb,
      created_at timestamptz NOT NULL DEFAULT now(),
      updated_at timestamptz NOT NULL DEFAULT now(),
      CONSTRAINT coupons_pct_range CHECK (type <> 'pct' OR value <= 100)
    );
    CREATE TRIGGER coupons_updated_at BEFORE UPDATE ON coupons FOR EACH ROW EXECUTE FUNCTION set_updated_at();

    CREATE TABLE orders (
      id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
      user_id bigint NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
      item_type order_item_type NOT NULL,
      item_id bigint NOT NULL,
      subtotal_paise integer NOT NULL CHECK (subtotal_paise >= 0),
      discount_paise integer NOT NULL DEFAULT 0 CHECK (discount_paise >= 0),
      total_paise integer NOT NULL CHECK (total_paise >= 0),
      coupon_id bigint REFERENCES coupons(id) ON DELETE SET NULL,
      status order_status NOT NULL DEFAULT 'pending',
      created_at timestamptz NOT NULL DEFAULT now(),
      paid_at timestamptz,
      updated_at timestamptz NOT NULL DEFAULT now(),
      CONSTRAINT orders_total CHECK (total_paise = subtotal_paise - discount_paise)
    );
    CREATE INDEX orders_user_idx ON orders (user_id, created_at DESC);
    CREATE INDEX orders_status_idx ON orders (status);
    CREATE TRIGGER orders_updated_at BEFORE UPDATE ON orders FOR EACH ROW EXECUTE FUNCTION set_updated_at();

    CREATE TABLE payments (
      id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
      order_id bigint NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
      method payment_method NOT NULL,
      provider_order_id text,
      provider_payment_id text UNIQUE,
      signature text,
      utr text,
      amount_paise integer NOT NULL CHECK (amount_paise >= 0),
      status payment_status NOT NULL DEFAULT 'created',
      raw jsonb,
      verified_by bigint REFERENCES users(id) ON DELETE SET NULL,
      verified_at timestamptz,
      created_at timestamptz NOT NULL DEFAULT now(),
      updated_at timestamptz NOT NULL DEFAULT now()
    );
    CREATE INDEX payments_order_idx ON payments (order_id);
    CREATE UNIQUE INDEX payments_utr_uq ON payments (utr) WHERE utr IS NOT NULL AND status <> 'rejected';
    CREATE INDEX payments_queue_idx ON payments (status) WHERE status = 'submitted';
    CREATE TRIGGER payments_updated_at BEFORE UPDATE ON payments FOR EACH ROW EXECUTE FUNCTION set_updated_at();

    CREATE TABLE enrollments (
      id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
      user_id bigint NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      course_id bigint NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
      order_id bigint REFERENCES orders(id) ON DELETE SET NULL,
      status enrollment_status NOT NULL DEFAULT 'active',
      source text NOT NULL DEFAULT 'purchase',
      progress jsonb NOT NULL DEFAULT '{}',
      enrolled_at timestamptz NOT NULL DEFAULT now(),
      UNIQUE (user_id, course_id)
    );
    CREATE INDEX enrollments_course_idx ON enrollments (course_id);

    CREATE TABLE coupon_redemptions (
      id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
      coupon_id bigint NOT NULL REFERENCES coupons(id) ON DELETE CASCADE,
      user_id bigint NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      order_id bigint NOT NULL UNIQUE REFERENCES orders(id) ON DELETE CASCADE,
      redeemed_at timestamptz NOT NULL DEFAULT now()
    );
    CREATE INDEX coupon_redemptions_coupon_idx ON coupon_redemptions (coupon_id);

    CREATE TABLE unclaimed_payments (
      id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
      utr text NOT NULL UNIQUE,
      amount_paise integer NOT NULL CHECK (amount_paise >= 0),
      sender text,
      matched_payment_id bigint REFERENCES payments(id) ON DELETE SET NULL,
      created_at timestamptz NOT NULL DEFAULT now()
    );
  `);
}

/** @param {import('knex').Knex} knex */
export async function down(knex) {
  await knex.raw(`DROP TABLE IF EXISTS unclaimed_payments, coupon_redemptions, enrollments, payments, orders, coupons;`);
}
