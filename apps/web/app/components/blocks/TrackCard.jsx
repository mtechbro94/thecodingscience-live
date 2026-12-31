import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router';
import { Badge } from '~/components/ui';
import { useI18n } from '~/i18n';
import { Cover } from './Cover.jsx';

const TRACK_COURSE_FEE = /** @type {Record<string, string>} */ ({
  'ai-explorers': '₹999 / course',
  'ai-innovators': '₹1,999 / course',
  'ai-architects': '₹4,999 / course',
});

/** @param {{ track: any }} props */
export function TrackCard({ track }) {
  const { t, lp } = useI18n();
  const perCourse = TRACK_COURSE_FEE[track.slug];
  return (
    <Link to={lp(`/career-tracks/${track.slug}`)} className="glass lift group flex flex-col overflow-hidden rounded-card hover:border-brand-600/40 dark:hover:border-brand-300/30">
      <div className="relative overflow-hidden">
        <Cover src={track.cover_url} title={track.name} className="transition duration-700 ease-out group-hover:scale-[1.05]" />
      </div>
      <div className="flex flex-1 flex-col px-5 pb-5 pt-5">
        <div className="flex items-start justify-between gap-3">
          <h3 className="text-xl font-medium transition-colors group-hover:text-brand-700 dark:group-hover:text-brand-300">{track.name}</h3>
          {track.badge && <Badge>{track.badge}</Badge>}
        </div>
        {track.summary && <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">{track.summary}</p>}
        <p className="mt-3 text-xs font-medium text-slate-500">{t('common.courseCount', { count: Number(track.course_count) })}{track.duration ? ` · ${track.duration}` : ''}</p>
        <div className="mt-auto flex items-center justify-between gap-3 border-t border-slate-900/[0.07] pt-4 dark:border-white/[0.08]">
          <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
            {perCourse ?? 'Pay per course'}
          </span>
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-brand-700 dark:text-brand-300">
            Explore pathway <ArrowRight aria-hidden="true" className="size-3.5 transition-transform group-hover:translate-x-0.5" />
          </span>
        </div>
      </div>
    </Link>
  );
}
