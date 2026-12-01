import { z } from 'zod';

const IMAGES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
const MB = 1024 * 1024;

/**
 * What can be uploaded, by purpose (architecture §10): allowed types, size cap, privacy and who may upload.
 * @type {Record<string, { mimes: string[], maxBytes: number, private: boolean, roles: ('student' | 'trainer' | 'admin' | 'anonymous')[], label: string }>}
 */
export const UPLOAD_PURPOSES = {
  avatar: { mimes: IMAGES, maxBytes: 2 * MB, private: false, roles: ['student', 'trainer', 'admin'], label: 'Profile photo' },
  cover: { mimes: IMAGES, maxBytes: 5 * MB, private: false, roles: ['trainer', 'admin'], label: 'Cover image' },
  story: { mimes: IMAGES, maxBytes: 2 * MB, private: false, roles: ['admin'], label: 'Photo' },
  team: { mimes: IMAGES, maxBytes: 2 * MB, private: false, roles: ['admin'], label: 'Photo' },
  resume: { mimes: ['application/pdf'], maxBytes: 5 * MB, private: true, roles: ['anonymous', 'student', 'trainer', 'admin'], label: 'Résumé (PDF)' },
  resource: {
    mimes: [...IMAGES, 'application/pdf', 'application/zip', 'application/x-zip-compressed', 'text/plain', 'text/csv', 'application/x-ipynb+json', 'application/json',
      'application/vnd.openxmlformats-officedocument.presentationml.presentation', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'],
    maxBytes: 50 * MB, private: false, roles: ['trainer', 'admin'], label: 'Course file',
  },
};
/** @typedef {keyof typeof UPLOAD_PURPOSES} UploadPurpose */

export const presignSchema = z.object({
  purpose: z.enum(/** @type {[string, ...string[]]} */ (Object.keys(UPLOAD_PURPOSES))),
  mime: z.string().max(120),
  size: z.coerce.number().int().positive(),
  filename: z.string().max(200).optional(),
}).superRefine((v, ctx) => {
  const p = UPLOAD_PURPOSES[v.purpose];
  if (!p) return;
  if (!p.mimes.includes(v.mime)) ctx.addIssue({ code: 'custom', path: ['mime'], message: `This file type isn't allowed for a ${p.label.toLowerCase()}` });
  if (v.size > p.maxBytes) ctx.addIssue({ code: 'custom', path: ['size'], message: `Max size is ${Math.round(p.maxBytes / MB)} MB` });
});

export const completeUploadSchema = z.object({
  key: z.string().regex(/^(public|private)\/[a-z]+\/\d{4}\/\d{2}\/[A-Za-z0-9_-]+\.[a-z0-9]{1,8}$/),
  alt: z.string().trim().max(200).optional(),
});
