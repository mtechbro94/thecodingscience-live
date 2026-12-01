import { useId, useRef, useState } from 'react';
import { Button } from '~/components/ui';
import { acceptFor, uploadFile } from '~/features/uploads/upload';
import { useI18n } from '~/i18n';

/**
 * File picker that uploads immediately and reports the media id. Shows an image preview for
 * image purposes and the file name otherwise.
 * @param {{ label: string, purpose: import('@tcs/shared').UploadPurpose, url?: string | null, onChange: (media: { id: number, url: string } | null) => void | Promise<void>, error?: string, hint?: string, name?: string }} props
 */
export function MediaInput({ label, purpose, url, onChange, error, hint, name }) {
  const { t } = useI18n();
  const id = useId();
  const input = useRef(/** @type {HTMLInputElement | null} */ (null));
  const [preview, setPreview] = useState(url ?? null);
  const [fileName, setFileName] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const isImage = purpose === 'avatar' || purpose === 'cover' || purpose === 'story' || purpose === 'team';

  async function pick(/** @type {File | undefined} */ file) {
    if (!file) return;
    setErr(''); setBusy(true);
    try {
      const media = await uploadFile(file, purpose);
      setPreview(media.url || null);
      setFileName(file.name);
      await onChange({ id: media.id, url: media.url });
    } catch (e) {
      setErr(/** @type {Error} */ (e).message);
    } finally {
      setBusy(false);
      if (input.current) input.current.value = '';
    }
  }

  const message = err || error;
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-sm font-medium text-slate-700 dark:text-slate-300">{label}</label>
      <div className="flex flex-wrap items-center gap-3">
        {isImage && preview && <img src={preview} alt="" className="size-16 rounded-xl object-cover ring-1 ring-slate-200 dark:ring-slate-700" />}
        {!isImage && fileName && <span className="text-sm">{fileName}</span>}
        <input ref={input} id={id} name={name} type="file" accept={acceptFor(purpose)} className="sr-only" onChange={(e) => pick(e.target.files?.[0])}
          aria-invalid={message ? true : undefined} aria-describedby={message ? `${id}-e` : hint ? `${id}-h` : undefined} />
        <Button size="sm" variant="secondary" disabled={busy} onClick={() => input.current?.click()}>
          {busy ? t('media.uploading') : preview || fileName ? t('media.replace') : t('media.choose')}
        </Button>
        {(preview || fileName) && !busy && (
          <Button size="sm" variant="ghost" onClick={async () => { setErr(''); try { await onChange(null); setPreview(null); setFileName(''); } catch (e) { setErr(/** @type {Error} */ (e).message); } }}>{t('media.remove')}</Button>
        )}
      </div>
      {message ? <p id={`${id}-e`} role="alert" className="text-sm text-danger">{message}</p>
        : hint ? <p id={`${id}-h`} className="text-xs text-slate-500">{hint}</p> : null}
    </div>
  );
}
