import { Link } from 'react-router';
import { CalendarDays, Radio, Star } from 'lucide-react';
import { Badge } from '~/components/ui';
import { formatINR } from '~/lib/format';
import { useI18n } from '~/i18n';
import { Cover } from './Cover.jsx';

/** Photos used for courses without their own cover (one is picked per title). */
const COURSE_COVERS = ['code-laptop', 'ai-circuit', 'team-study', 'workshop', 'mentor'];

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
    <Link to={lp(`/courses/${course.slug}`)} className="group flex flex-col overflow-hidden rounded-card bg-white shadow-sm ring-1 ring-slate-200 transition hover:-translate-y-0.5 hover:shadow-lg hover:ring-brand-200 dark:bg-slate-900 dark:ring-slate-800 dark:hover:ring-brand-800">
      <div className="relative">
        <Cover src={course.cover_url} title={course.title} fallback={COURSE_COVERS} />
        <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-xs font-semibold text-slate-800 shadow-sm dark:bg-slate-900/90 dark:text-slate-100">
          <Radio aria-hidden="true" className="size-3.5 text-accent-500" />{t(`course.mode_${course.mode ?? 'online'}`)}
        </span>
      </div>
      <div className="flex flex-1 flex-col p-5">
        <div className="flex flex-wrap gap-2">
          <Badge tone="neutral">{t(`level.${course.level}`)}</Badge>
          {course.duration && <Badge tone="neutral">{course.duration}</Badge>}
        </div>
        <h3 className="mt-3 text-lg font-bold leading-snug group-hover:text-brand-600 dark:group-hover:text-brand-300">{course.title}</h3>
        {course.summary && <p className="mt-1 line-clamp-2 text-sm text-slate-600 dark:text-slate-400">{course.summary}</p>}
        {(start || fewSeats) && (
          <p className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
            {start && <span className="inline-flex items-center gap-1.5 text-slate-700 dark:text-slate-300"><CalendarDays aria-hidden="true" className="size-4 text-brand-600 dark:text-brand-300" />{t('course.starts', { date: start.toLocaleDateString(`${locale}-IN`, { day: 'numeric', month: 'short', timeZone: 'Asia/Kolkata' }) })}</span>}
            {fewSeats && <span className="font-semibold text-accent-600 dark:text-accent-400">{t('course.seatsLeft', { count: course.seats_left })}</span>}
          </p>
        )}
        <div className="mt-auto flex items-end justify-between gap-3 pt-4">
          <p className="flex items-baseline gap-2">
            <span className="text-lg font-extrabold">{formatINR(course.price_paise)}</span>
            {strike && <s className="text-sm text-slate-500" aria-label={`${t('course.originalPrice')} ${formatINR(strike)}`}>{formatINR(strike)}</s>}
          </p>
          {course.review_count > 0 && (
            <span className="inline-flex items-center gap-1 text-sm text-slate-600 dark:text-slate-400">
              <Star aria-hidden="true" className="size-4 text-amber-500" fill="currentColor" />{course.rating} <span className="text-slate-400">({course.review_count})</span>
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}
