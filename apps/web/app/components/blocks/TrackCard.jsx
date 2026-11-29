import { Link } from 'react-router';
import { Badge } from '~/components/ui';
import { formatINR } from '~/lib/format';
import { useI18n } from '~/i18n';

/** @param {{ track: any }} props */
export function TrackCard({ track }) {
  const { t, lp } = useI18n();
  return (
    <Link to={lp(`/career-tracks/${track.slug}`)} className="group flex flex-col rounded-card bg-white p-6 shadow-sm ring-1 ring-slate-200 transition hover:shadow-lg dark:bg-slate-900 dark:ring-slate-800">
      <div className="flex items-start justify-between gap-3">
        <h3 className="text-lg font-bold group-hover:text-brand-600">{track.name}</h3>
        {track.badge && <Badge>{track.badge}</Badge>}
      </div>
      {track.summary && <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{track.summary}</p>}
      <p className="mt-3 text-sm text-slate-500">{t('common.courseCount', { count: Number(track.course_count) })}{track.duration ? ` · ${track.duration}` : ''}</p>
      <div className="mt-auto flex items-baseline gap-2 pt-4">
        <span className="text-xl font-extrabold">{formatINR(track.price_paise)}</span>
        {track.original_price_paise > track.price_paise && <s className="text-sm text-slate-500">{formatINR(track.original_price_paise)}</s>}
      </div>
    </Link>
  );
}
