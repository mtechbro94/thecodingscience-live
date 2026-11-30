import { Badge } from '~/components/ui';
import { formatDateTime } from '~/lib/format';
import { useI18n } from '~/i18n';

/**
 * Upcoming live classes for a student. The API sends join_url only inside the join window
 * (15 minutes before start until the end), so the button appears exactly when it works.
 * @param {{ sessions: any[], showCourse?: boolean, emptyText?: string }} props
 */
export function ClassList({ sessions, showCourse, emptyText }) {
  const { t, locale } = useI18n();
  if (!sessions.length) return <p className="p-4 text-sm text-slate-500">{emptyText ?? t('classes.none')}</p>;
  const now = Date.now();
  return (
    <ul className="divide-y divide-slate-100 dark:divide-slate-800">
      {sessions.map((s) => {
        const live = new Date(s.starts_at).getTime() <= now;
        return (
          <li key={s.id} className="flex flex-wrap items-center gap-3 p-4 text-sm">
            <span className="min-w-0 flex-1 basis-48">
              {showCourse && <span className="block text-xs font-semibold text-brand-700 dark:text-brand-300">{s.course_title}</span>}
              <span className="font-semibold">{s.title}</span> {live && s.join_open && <Badge tone="danger">{t('classes.live')}</Badge>}
              <span className="block text-xs text-slate-500">{formatDateTime(s.starts_at, locale)} {t('classes.ist')} · {t('classes.minutes', { count: s.duration_min })}</span>
            </span>
            {s.join_url ? (
              <a href={s.join_url} target="_blank" rel="noopener noreferrer" className="inline-flex h-9 items-center rounded-xl bg-accent-500 px-4 font-semibold text-white hover:bg-accent-600">{t('classes.join')}</a>
            ) : (
              <span className="text-xs text-slate-500">{s.has_link ? t('classes.opensSoon') : t('classes.noLink')}</span>
            )}
          </li>
        );
      })}
    </ul>
  );
}
