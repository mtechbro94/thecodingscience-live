import { Link } from 'react-router';
import { ArrowRight, CalendarDays, Radio, Star } from 'lucide-react';
import { Badge } from '~/components/ui';
import { formatINR } from '~/lib/format';
import { useI18n } from '~/i18n';
import { Cover } from './Cover.jsx';

const LEVEL_TONE = /** @type {const} */ ({ beginner: 'success', intermediate: 'brand', advanced: 'warning' });

/** Earliest future start: an open batch, else the course's own next batch date. @param {any} c */
export function nextStart(c) {
  const at = [c.next_open_batch_at, c.next_batch_at].filter(Boolean).map((d) => new Date(d)).filter((d) => d > new Date());
  return at.length ? new Date(Math.min(...at.map(Number))) : null;
}

/** @param {{ course: any }} props */
export function CourseCard({ course }) {
  const { t, lp, locale } = useI18n();
  const start = nextStart(course);
  const strike = course.original_price_paise > course.price_paise ? course.original_price_paise : null;
  const discountPct = strike ? Math.round(((strike - course.price_paise) / strike) * 100) : 0;
  const fewSeats = course.seats_left != null && course.seats_left > 0 && course.seats_left <= 10;
  return (
    <Link to={lp(`/courses/${course.slug}`)} className="glass lift group flex flex-col overflow-hidden rounded-card hover:border-brand-600/40 dark:hover:border-brand-300/30">
      <div className="relative overflow-hidden">
        <Cover src={course.cover_url} title={course.title} level={course.level} className="transition duration-700 ease-out group-hover:scale-[1.05]" />
        <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-md bg-white/95 px-2 py-1 text-xs font-medium text-slate-800 shadow-sm">
          <Radio aria-hidden="true" className="size-3 text-accent-600" />{t(`course.mode_${course.mode ?? 'online'}`)}
        </span>
        {discountPct > 0 && (
          <span className="absolute right-3 top-3 rounded-md bg-accent-500 px-2 py-1 text-xs font-bold text-slate-950 shadow-sm">
            {discountPct}% OFF
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col px-5 pb-5 pt-4">
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone={LEVEL_TONE[/** @type {keyof typeof LEVEL_TONE} */ (course.level)] ?? 'neutral'}>{t(`level.${course.level}`)}</Badge>
          {course.duration && <Badge tone="neutral">{course.duration}</Badge>}
        </div>
        <h3 className="mt-3.5 text-[1.2rem] font-medium leading-snug transition-colors group-hover:text-brand-700 dark:group-hover:text-brand-300">{course.title}</h3>
        {course.summary && <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">{course.summary}</p>}
        {(start || fewSeats) && (
          <p className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium">
            {start && <span className="inline-flex items-center gap-1.5 text-slate-700 dark:text-slate-300"><CalendarDays aria-hidden="true" className="size-3.5 text-brand-600 dark:text-brand-300" />{t('course.starts', { date: start.toLocaleDateString(`${locale}-IN`, { day: 'numeric', month: 'short', timeZone: 'Asia/Kolkata' }) })}</span>}
            {fewSeats && <span className="font-semibold text-accent-700 dark:text-accent-400">{t('course.seatsLeft', { count: course.seats_left })}</span>}
          </p>
        )}
        <div className="mt-auto flex items-center justify-between gap-3 border-t border-slate-900/[0.07] pt-4 dark:border-white/[0.08]">
          <p className="tabular-nums flex items-baseline gap-2">
            <span className="font-display text-lg font-medium tracking-tight">{formatINR(course.price_paise)}</span>
            {strike && <s className="text-xs text-slate-500" aria-label={`${t('course.originalPrice')} ${formatINR(strike)}`}>{formatINR(strike)}</s>}
          </p>
          {course.review_count > 0 ? (
            <span className="tabular-nums inline-flex items-center gap-1 text-xs font-medium text-slate-600 dark:text-slate-400">
              <Star aria-hidden="true" className="size-3.5 text-amber-500" fill="currentColor" />{course.rating} <span className="text-slate-500">({course.review_count})</span>
            </span>
          ) : (
            <span className="grid size-9 place-items-center rounded-lg bg-slate-900/[0.05] text-slate-700 transition-colors duration-200 group-hover:bg-brand-700 group-hover:text-white dark:bg-white/[0.07] dark:text-slate-200 dark:group-hover:bg-brand-300 dark:group-hover:text-slate-950">
              <ArrowRight aria-hidden="true" className="size-4 transition-transform duration-200 group-hover:translate-x-0.5" /><span className="sr-only">View</span>
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}
