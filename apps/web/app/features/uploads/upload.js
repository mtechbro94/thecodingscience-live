import { UPLOAD_PURPOSES } from '@tcs/shared';
import { mutate } from '~/features/dash/useApi';

/**
 * Upload a file: presign on the API, PUT straight to storage, then register the media row.
 * Checks type and size first so the user gets an instant answer.
 * @param {File} file
 * @param {import('@tcs/shared').UploadPurpose} purpose
 * @returns {Promise<{ id: number, url: string, mime: string, size: number, is_private: boolean }>}
 */
export async function uploadFile(file, purpose) {
  const spec = UPLOAD_PURPOSES[purpose];
  if (!spec.mimes.includes(file.type)) throw new Error(`This file type isn't allowed for a ${spec.label.toLowerCase()}.`);
  if (file.size > spec.maxBytes) throw new Error(`The file is too big. Max size is ${Math.round(spec.maxBytes / 1024 / 1024)} MB.`);
  const pre = (await mutate('/uploads/presign', 'POST', { purpose, mime: file.type, size: file.size, filename: file.name })).data;
  const put = await fetch(pre.url, { method: pre.method, headers: pre.headers, body: file });
  if (!put.ok) throw new Error('Upload failed. Please try again.');
  return (await mutate('/uploads/complete', 'POST', { key: pre.key })).data;
}

/** Accept attribute for a purpose's file input. @param {import('@tcs/shared').UploadPurpose} purpose */
export const acceptFor = (purpose) => UPLOAD_PURPOSES[purpose].mimes.join(',');
