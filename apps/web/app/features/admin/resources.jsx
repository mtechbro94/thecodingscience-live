import {
  ROLES, USER_STATUSES, BLOG_STATUSES, COUPON_TYPES, COURSE_LEVELS, INTERNSHIP_CATEGORIES, PUBLISH_STATUSES,
} from '@tcs/shared';
import { StatusBadge } from '~/components/dash';
import { formatDate, formatINR, levelLabel } from '~/lib/format';
import { CourseListEditor, UserAccess } from './editors.jsx';
import { TranslationEditor } from './TranslationEditor.jsx';

/** @param {import('@tcs/shared').TranslatableType} type */
const hindi = (type) => (/** @type {any} */ row) => <TranslationEditor key={`hi-${row.id}`} type={type} id={row.id} source={row} card={false} />;

const yesNo = (/** @type {boolean} */ v) => (v ? 'Yes' : 'No');
const levels = /** @type {[string, string][]} */ (COURSE_LEVELS.map((l) => [l, levelLabel(l)]));

/** Admin resource screens driven by ResourcePage. @type {Record<string, import('./ResourcePage.jsx').ResourceConfig>} */
export const RESOURCES = {
  users: {
    title: 'Users', singular: 'user', subtitle: 'Students, trainers and admins. Deactivating someone signs them out everywhere.', api: '/admin/users', wide: true, noDelete: true,
    filters: [{ name: 'role', label: 'Role', options: [...ROLES] }, { name: 'status', label: 'Status', options: [...USER_STATUSES] }],
    label: (r) => r.name,
    columns: [
      { key: 'name', label: 'Name' },
      { key: 'email', label: 'Email' },
      { key: 'role', label: 'Role', render: (r) => <span className="capitalize">{r.role}</span> },
      { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
      { key: 'last_login_at', label: 'Last sign-in', render: (r) => formatDate(r.last_login_at) || 'Never' },
    ],
    fields: [
      { name: 'email', label: 'Email', type: 'email', required: true, createOnly: true },
      { name: 'name', label: 'Name', required: true },
      { name: 'phone', label: 'Phone' },
      { name: 'role', label: 'Role', type: 'select', options: [...ROLES], required: true },
      { name: 'status', label: 'Status', type: 'select', options: [...USER_STATUSES], required: true },
      { name: 'password', label: 'Password', type: 'password', hint: 'Required for trainers and admins. Students sign in with Google. Leave empty to keep the current one.' },
      { name: 'trainerApproved', label: 'Trainer approved', type: 'checkbox', from: 'trainer_approved' },
    ],
    extra: (row, reload) => <UserAccess key={row.id} user={row} onChange={reload} />,
  },
  courses: {
    title: 'Courses', singular: 'course', subtitle: 'Catalogue, pricing and trainers. Open a course to edit its curriculum and recordings.',
    api: '/admin/courses', href: (r) => `/admin/courses/${r.id}`,
    filters: [{ name: 'status', label: 'Status', options: [...PUBLISH_STATUSES] }],
    columns: [
      { key: 'title', label: 'Title' },
      { key: 'price_paise', label: 'Price', render: (r) => formatINR(r.price_paise) },
      { key: 'level', label: 'Level', render: (r) => levelLabel(r.level) },
      { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
      { key: 'featured', label: 'Featured', render: (r) => (r.featured ? '★ Featured' : '') },
    ],
    fields: [
      { name: 'title', label: 'Title', required: true },
      { name: 'pricePaise', label: 'Price', type: 'money', required: true },
      { name: 'status', label: 'Status', type: 'select', options: [...PUBLISH_STATUSES], required: true },
      { name: 'level', label: 'Level', type: 'select', options: levels, required: true },
    ],
  },
  tracks: {
    title: 'Career tracks', singular: 'track', subtitle: 'Bundled learning paths.', api: '/admin/tracks', wide: true,
    filters: [{ name: 'status', label: 'Status', options: [...PUBLISH_STATUSES] }],
    label: (r) => r.name,
    columns: [
      { key: 'name', label: 'Name' },
      { key: 'price_paise', label: 'Price', render: (r) => formatINR(r.price_paise) },
      { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
      { key: 'sort_order', label: 'Order' },
    ],
    fields: [
      { name: 'name', label: 'Name', required: true },
      { name: 'slug', label: 'URL slug', hint: 'Leave empty to generate from the name.' },
      { name: 'summary', label: 'Summary', type: 'textarea' },
      { name: 'description', label: 'Description', type: 'textarea' },
      { name: 'duration', label: 'Duration', placeholder: '6 months' },
      { name: 'pricePaise', label: 'Price', type: 'money', required: true },
      { name: 'originalPricePaise', label: 'Original price (struck through)', type: 'money', nullable: true },
      { name: 'badge', label: 'Badge', placeholder: 'Most popular' },
      { name: 'coverMediaId', label: 'Cover image', type: 'media', purpose: 'cover', urlFrom: 'cover_url', nullable: true },
      { name: 'outcomes', label: 'Outcomes (one per line)', type: 'list' },
      { name: 'requirements', label: 'Requirements (one per line)', type: 'list' },
      { name: 'status', label: 'Status', type: 'select', options: [...PUBLISH_STATUSES], required: true },
      { name: 'isFeatured', label: 'Feature on the home page', type: 'checkbox' },
      { name: 'sortOrder', label: 'Sort order', type: 'number' },
    ],
    extra: (row, reload) => <div className="space-y-6"><CourseListEditor key={row.id} api="/admin/tracks" id={row.id} courses={row.courses} withRequired onSaved={reload} />{hindi('track')(row)}</div>,
  },
  combos: {
    title: 'Combo programs', singular: 'combo', subtitle: 'Discounted course bundles.', api: '/admin/combos', wide: true,
    filters: [{ name: 'status', label: 'Status', options: [...PUBLISH_STATUSES] }],
    label: (r) => r.name,
    columns: [
      { key: 'name', label: 'Name' },
      { key: 'price_paise', label: 'Price', render: (r) => formatINR(r.price_paise) },
      { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
    ],
    fields: [
      { name: 'name', label: 'Name', required: true },
      { name: 'slug', label: 'URL slug', hint: 'Leave empty to generate from the name.' },
      { name: 'description', label: 'Description', type: 'textarea' },
      { name: 'pricePaise', label: 'Price', type: 'money', required: true },
      { name: 'originalPricePaise', label: 'Original price', type: 'money', nullable: true },
      { name: 'badge', label: 'Badge' },
      { name: 'status', label: 'Status', type: 'select', options: [...PUBLISH_STATUSES], required: true },
      { name: 'sortOrder', label: 'Sort order', type: 'number' },
    ],
    extra: (row, reload) => <div className="space-y-6"><CourseListEditor key={row.id} api="/admin/combos" id={row.id} courses={row.courses} onSaved={reload} />{hindi('combo')(row)}</div>,
  },
  blog: {
    title: 'Blog', singular: 'post', subtitle: 'Publish posts, including trainer posts sent for review.', api: '/admin/blogs', wide: true,
    filters: [{ name: 'status', label: 'Status', options: [...BLOG_STATUSES] }],
    columns: [
      { key: 'title', label: 'Title' },
      { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
      { key: 'published_at', label: 'Published', render: (r) => formatDate(r.published_at) || '—' },
      { key: 'updated_at', label: 'Updated', render: (r) => formatDate(r.updated_at) },
    ],
    fields: [
      { name: 'title', label: 'Title', required: true },
      { name: 'slug', label: 'URL slug', hint: 'Leave empty to generate from the title.' },
      { name: 'excerpt', label: 'Summary', type: 'textarea' },
      { name: 'coverMediaId', label: 'Cover image', type: 'media', purpose: 'cover', urlFrom: 'cover_url', nullable: true },
      { name: 'contentMd', label: 'Post (Markdown)', type: 'markdown', from: 'content_md' },
      { name: 'status', label: 'Status', type: 'select', options: [...BLOG_STATUSES], required: true },
    ],
    extra: hindi('blog'),
  },
  coupons: {
    title: 'Coupons', singular: 'coupon', subtitle: 'Discount codes applied at checkout.', api: '/admin/coupons',
    filters: [{ name: 'isActive', label: 'Active', options: [['true', 'Active'], ['false', 'Inactive']] }],
    label: (r) => r.code,
    columns: [
      { key: 'code', label: 'Code' },
      { key: 'value', label: 'Discount', render: (r) => (r.type === 'pct' ? `${r.value}%` : formatINR(r.value)) },
      { key: 'uses', label: 'Uses', render: (r) => `${r.uses ?? 0}${r.max_uses ? ` / ${r.max_uses}` : ''} uses` },
      { key: 'valid_until', label: 'Valid until', render: (r) => formatDate(r.valid_until) || 'No end date' },
      { key: 'is_active', label: 'Active', render: (r) => <StatusBadge status={r.is_active ? 'active' : 'revoked'} /> },
    ],
    fields: [
      { name: 'code', label: 'Code', required: true, placeholder: 'DIWALI20' },
      { name: 'type', label: 'Type', type: 'select', options: COUPON_TYPES.map((t) => [t, t === 'pct' ? 'Percent off' : 'Fixed amount off (paise)']), required: true },
      { name: 'value', label: 'Value', type: 'number', required: true, hint: 'Percent (1–100), or paise for a fixed amount: 50000 = ₹500.' },
      { name: 'minPurchasePaise', label: 'Minimum purchase', type: 'money' },
      { name: 'maxUses', label: 'Max uses', type: 'number', nullable: true },
      { name: 'validFrom', label: 'Valid from', type: 'datetime', nullable: true },
      { name: 'validUntil', label: 'Valid until', type: 'datetime', nullable: true },
      { name: 'isActive', label: 'Active', type: 'checkbox' },
    ],
  },
  internships: {
    title: 'Internships', singular: 'internship', subtitle: 'Openings shown on the internships page.', api: '/admin/internships',
    filters: [{ name: 'category', label: 'Category', options: [...INTERNSHIP_CATEGORIES] }],
    columns: [
      { key: 'title', label: 'Title' },
      { key: 'category', label: 'Category', render: (r) => <span className="capitalize">{r.category}</span> },
      { key: 'duration', label: 'Duration' },
      { key: 'is_active', label: 'Active', render: (r) => yesNo(r.is_active) },
    ],
    fields: [
      { name: 'title', label: 'Title', required: true },
      { name: 'category', label: 'Category', type: 'select', options: [...INTERNSHIP_CATEGORIES], required: true },
      { name: 'description', label: 'Description', type: 'textarea' },
      { name: 'duration', label: 'Duration' },
      { name: 'skills', label: 'Skills (one per line)', type: 'list' },
      { name: 'externalFormUrl', label: 'External form link', type: 'url', nullable: true, hint: 'Optional. Leave empty to use the built-in application form.' },
      { name: 'isActive', label: 'Active', type: 'checkbox' },
    ],
    extra: hindi('internship'),
  },
  positions: {
    title: 'Trainer openings', singular: 'opening', subtitle: 'Shown on the careers page.', api: '/admin/positions',
    columns: [
      { key: 'title', label: 'Title' },
      { key: 'location', label: 'Location' },
      { key: 'employment_type', label: 'Type' },
      { key: 'is_active', label: 'Active', render: (r) => yesNo(r.is_active) },
    ],
    fields: [
      { name: 'title', label: 'Title', required: true },
      { name: 'description', label: 'Description', type: 'textarea' },
      { name: 'expertiseRequired', label: 'Expertise required' },
      { name: 'minExperience', label: 'Minimum experience (years)', type: 'number', nullable: true },
      { name: 'location', label: 'Location' },
      { name: 'employmentType', label: 'Employment type', placeholder: 'Part-time' },
      { name: 'stipendInfo', label: 'Pay / stipend' },
      { name: 'applicationUrl', label: 'External application link', type: 'url', nullable: true },
      { name: 'isActive', label: 'Active', type: 'checkbox' },
    ],
    extra: hindi('position'),
  },
  stories: {
    title: 'Success stories', singular: 'story', subtitle: 'Testimonials on the home page.', api: '/admin/stories',
    label: (r) => r.name,
    columns: [
      { key: 'name', label: 'Name' },
      { key: 'title', label: 'Role' },
      { key: 'rating', label: 'Rating', render: (r) => (r.rating ? '★'.repeat(r.rating) : '') },
      { key: 'is_active', label: 'Shown', render: (r) => yesNo(r.is_active) },
    ],
    fields: [
      { name: 'name', label: 'Name', required: true },
      { name: 'title', label: 'Role or company', placeholder: 'SDE at Acme' },
      { name: 'body', label: 'Story', type: 'textarea', required: true },
      { name: 'photoMediaId', label: 'Photo', type: 'media', purpose: 'story', urlFrom: 'photo_url', nullable: true },
      { name: 'rating', label: 'Rating', type: 'select', options: [[5, '5 stars'], [4, '4 stars'], [3, '3 stars'], [2, '2 stars'], [1, '1 star']], nullable: true },
      { name: 'isActive', label: 'Show on the site', type: 'checkbox' },
      { name: 'sortOrder', label: 'Sort order', type: 'number' },
    ],
    extra: hindi('story'),
  },
};
