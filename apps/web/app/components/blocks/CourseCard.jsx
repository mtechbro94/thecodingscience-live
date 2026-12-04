import { Link } from 'react-router';
import { ArrowRight, CalendarDays, Radio, Star } from 'lucide-react';
import { Badge } from '~/components/ui';
import { formatINR } from '~/lib/format';
import { useI18n } from '~/i18n';
import { Cover } from './Cover.jsx';

/** Photos used for courses without their own cover (one is picked per title). */
const COURSE_COVERS = ['code-laptop', 'ai-circuit', 'team-study', 'workshop', 'mentor'];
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
  const fewSeats = course.seats_left != null && course.seats_left > 0 && course.seats_left <= 10;
  return (
    <Link to={lp(`/courses/${course.slug}`)} className="group flex flex-col overflow-hidden rounded-card bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)] ring-1 ring-slate-200/90 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md hover:ring-brand-300 dark:bg-slate-900/90 dark:ring-slate-800 dark:hover:ring-brand-700">
      <div className="relative overflow-hidden">
        <Cover src={course.cover_url} title={course.title} fallback={COURSE_COVERS} className="transition duration-500 group-hover:scale-[1.03]" />
        <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-lg bg-slate-950/75 px-2.5 py-1 text-[11px] font-semibold text-white ring-1 ring-white/15 backdrop-blur-md">
          <Radio aria-hidden="true" className="size-3 text-accent-400" />{t(`course.mode_${course.mode ?? 'online'}`)}
        </span>
      </div>
      <div className="flex flex-1 flex-col p-5">
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone={LEVEL_TONE[/** @type {keyof typeof LEVEL_TONE} */ (course.level)] ?? 'neutral'}>{t(`level.${course.level}`)}</Badge>
          {course.duration && <Badge tone="neutral">{course.duration}</Badge>}
        </div>
        <h3 className="mt-3 text-lg font-bold leading-snug tracking-tight group-hover:text-brand-600 dark:group-hover:text-brand-300">{course.title}</h3>
        {course.summary && <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">{course.summary}</p>}
        {(start || fewSeats) && (
          <p className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium">
            {start && <span className="inline-flex items-center gap-1.5 text-slate-700 dark:text-slate-300"><CalendarDays aria-hidden="true" className="size-3.5 text-brand-600 dark:text-brand-300" />{t('course.starts', { date: start.toLocaleDateString(`${locale}-IN`, { day: 'numeric', month: 'short', timeZone: 'Asia/Kolkata' }) })}</span>}
            {fewSeats && <span className="font-semibold text-accent-600 dark:text-accent-400">{t('course.seatsLeft', { count: course.seats_left })}</span>}
          </p>
        )}
        <div className="mt-auto flex items-center justify-between gap-3 border-t border-slate-100 pt-4 dark:border-slate-800/80">
          <p className="tabular-nums flex items-baseline gap-2">
            <span className="text-lg font-extrabold tracking-tight">{formatINR(course.price_paise)}</span>
            {strike && <s className="text-xs text-slate-500" aria-label={`${t('course.originalPrice')} ${formatINR(strike)}`}>{formatINR(strike)}</s>}
          </p>
          {course.review_count > 0 ? (
            <span className="tabular-nums inline-flex items-center gap-1 text-xs font-medium text-slate-600 dark:text-slate-400">
              <Star aria-hidden="true" className="size-3.5 text-amber-500" fill="currentColor" />{course.rating} <span className="text-slate-400">({course.review_count})</span>
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-brand-600 dark:text-brand-300">
              View <ArrowRight aria-hidden="true" className="size-3.5 transition-transform group-hover:translate-x-0.5" />
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}
