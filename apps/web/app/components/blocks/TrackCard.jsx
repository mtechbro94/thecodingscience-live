import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router';
import { Badge } from '~/components/ui';
import { formatINR } from '~/lib/format';
import { useI18n } from '~/i18n';
import { Cover } from './Cover.jsx';

/** Photos used for programmes without their own cover. */
const TRACK_COVERS = ['ai-circuit', 'team-study', 'workshop'];

/** @param {{ track: any }} props */
export function TrackCard({ track }) {
  const { t, lp } = useI18n();
  return (
    <Link to={lp(`/career-tracks/${track.slug}`)} className="group flex flex-col overflow-hidden rounded-card bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)] ring-1 ring-slate-200/90 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md hover:ring-brand-300 dark:bg-slate-900/90 dark:ring-slate-800 dark:hover:ring-brand-700">
      <div className="overflow-hidden">
        <Cover src={track.cover_url} title={track.name} fallback={[TRACK_COVERS[track.id % TRACK_COVERS.length]]} className="transition duration-500 group-hover:scale-[1.03]" />
      </div>
      <div className="flex flex-1 flex-col p-6">
        <div className="flex items-start justify-between gap-3">
          <h3 className="text-lg font-bold tracking-tight group-hover:text-brand-600 dark:group-hover:text-brand-300">{track.name}</h3>
          {track.badge && <Badge>{track.badge}</Badge>}
        </div>
        {track.summary && <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">{track.summary}</p>}
        <p className="mt-3 text-xs font-medium text-slate-500">{t('common.courseCount', { count: Number(track.course_count) })}{track.duration ? ` · ${track.duration}` : ''}</p>
        <div className="mt-auto flex items-center justify-between gap-3 border-t border-slate-100 pt-4 dark:border-slate-800/80">
          <div className="tabular-nums flex items-baseline gap-2">
            <span className="text-xl font-extrabold tracking-tight">{formatINR(track.price_paise)}</span>
            {track.original_price_paise > track.price_paise && <s className="text-xs text-slate-500">{formatINR(track.original_price_paise)}</s>}
          </div>
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-brand-600 dark:text-brand-300">
            Explore <ArrowRight aria-hidden="true" className="size-3.5 transition-transform group-hover:translate-x-0.5" />
          </span>
        </div>
      </div>
    </Link>
  );
}
