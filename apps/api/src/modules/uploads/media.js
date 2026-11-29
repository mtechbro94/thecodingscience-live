import { AppError } from '../../middleware/errors.js';

/**
 * Check a media id before attaching it: it must exist, be of the expected upload purpose and,
 * unless the caller is an admin, have been uploaded by the caller. null/undefined pass through.
 * @param {import('knex').Knex} db
 * @param {number | null | undefined} mediaId
 * @param {string} purpose
 * @param {{ id: number, role: string } | null | undefined} user
 * @param {string} field  API field name for the error
 * @param {number[]} [sessionMedia]  ids this session uploaded (for anonymous callers)
 */
export async function assertMedia(db, mediaId, purpose, user, field, sessionMedia = []) {
  if (mediaId == null) return;
  const m = await db('media').where({ id: mediaId }).first('storage_key', 'uploaded_by');
  const okPurpose = m?.storage_key.split('/')[1] === purpose;
  const okOwner = m && (user?.role === 'admin' || (user ? m.uploaded_by === user.id : m.uploaded_by === null && sessionMedia.includes(mediaId)));
  if (!m || !okPurpose || !okOwner) throw new AppError('validation_failed', 'That file is not valid here', { [field]: ['That file is not valid here'] });
}
