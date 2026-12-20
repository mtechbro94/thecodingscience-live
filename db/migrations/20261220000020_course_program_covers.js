/**
 * Link cover images in `public/images/programs/*` and `public/images/courses/*` to the 3 AI programmes
 * and 18 courses. Only sets `cover_media_id` when currently NULL so admin-uploaded covers stay intact.
 */

const TRACK_COVERS = [
  { slug: 'ai-explorers', url: '/images/programs/ai-explorers.jpg', mime: 'image/jpeg', alt: 'AI Explorers Beginner Programme cover' },
  { slug: 'ai-innovators', url: '/images/programs/ai-innovators.jpg', mime: 'image/jpeg', alt: 'AI Innovators Intermediate Programme cover' },
  { slug: 'ai-architects', url: '/images/programs/ai-architects.jpg', mime: 'image/jpeg', alt: 'AI Architects Advanced Programme cover' },
];

const COURSE_COVERS = [
  { slug: 'ae-101-ai-and-digital-essentials', ext: 'jpg', mime: 'image/jpeg' },
  { slug: 'ae-102-scratch-coding-with-ai', ext: 'jpg', mime: 'image/jpeg' },
  { slug: 'ae-103-python-with-ai-for-beginners', ext: 'jpg', mime: 'image/jpeg' },
  { slug: 'ae-104-web-development-with-ai', ext: 'jpg', mime: 'image/jpeg' },
  { slug: 'ae-105-data-science-for-beginners', ext: 'jpg', mime: 'image/jpeg' },
  { slug: 'ae-106-generative-ai-tools-and-prompt-engineering', ext: 'svg', mime: 'image/svg+xml' },
  { slug: 'ai-201-python-programming-with-ai', ext: 'svg', mime: 'image/svg+xml' },
  { slug: 'ai-202-dsa-with-python', ext: 'svg', mime: 'image/svg+xml' },
  { slug: 'ai-203-full-stack-development-with-ai', ext: 'jpg', mime: 'image/jpeg' },
  { slug: 'ai-204-data-analytics-with-genai', ext: 'svg', mime: 'image/svg+xml' },
  { slug: 'ai-205-machine-learning-with-python', ext: 'svg', mime: 'image/svg+xml' },
  { slug: 'ai-206-generative-ai-app-development', ext: 'svg', mime: 'image/svg+xml' },
  { slug: 'aa-301-deep-learning-and-neural-networks', ext: 'svg', mime: 'image/svg+xml' },
  { slug: 'aa-302-computer-vision-and-multimodal-ai', ext: 'svg', mime: 'image/svg+xml' },
  { slug: 'aa-303-llm-engineering-and-rag', ext: 'jpg', mime: 'image/jpeg' },
  { slug: 'aa-304-agentic-ai-engineering', ext: 'jpg', mime: 'image/jpeg' },
  { slug: 'aa-305-mlops-and-llmops', ext: 'svg', mime: 'image/svg+xml' },
  { slug: 'aa-306-ai-product-engineering', ext: 'svg', mime: 'image/svg+xml' },
];

async function ensureMedia(knex, { storage_key, url, mime, alt }) {
  let row = await knex('media').where({ storage_key }).first('id');
  if (!row) {
    [row] = await knex('media')
      .insert({ storage_key, url, mime, size: 0, alt })
      .returning('id');
  }
  return row.id;
}

/** @param {import('knex').Knex} knex */
export async function up(knex) {
  for (const t of TRACK_COVERS) {
    const mediaId = await ensureMedia(knex, {
      storage_key: `programs/${t.slug}.jpg`,
      url: t.url,
      mime: t.mime,
      alt: t.alt,
    });
    await knex('career_tracks')
      .where({ slug: t.slug })
      .whereNull('cover_media_id')
      .update({ cover_media_id: mediaId });
  }

  for (const c of COURSE_COVERS) {
    const mediaId = await ensureMedia(knex, {
      storage_key: `courses/${c.slug}.${c.ext}`,
      url: `/images/courses/${c.slug}.${c.ext}`,
      mime: c.mime,
      alt: `${c.slug} cover illustration`,
    });
    await knex('courses')
      .where({ slug: c.slug })
      .whereNull('cover_media_id')
      .update({ cover_media_id: mediaId });
  }
}

/** @param {import('knex').Knex} knex */
export async function down() {
  // No-op: keep media links non-destructive.
}
