import { Link } from 'react-router';
import { Badge } from '~/components/ui';
import { formatINR } from '~/lib/format';
import { useI18n } from '~/i18n';
import { Cover } from './Cover.jsx';

/** @param {{ course: any }} props */
export function CourseCard({ course }) {
  const { t, lp } = useI18n();
  return (
    <Link to={lp(`/courses/${course.slug}`)} className="group flex flex-col overflow-hidden rounded-card bg-white shadow-sm ring-1 ring-slate-200 transition hover:-translate-y-0.5 hover:shadow-lg dark:bg-slate-900 dark:ring-slate-800">
      <Cover src={course.cover_url} title={course.title} />
      <div className="flex flex-1 flex-col p-5">
        <div className="flex flex-wrap gap-2">
          <Badge tone="neutral">{t(`level.${course.level}`)}</Badge>
          {course.duration && <Badge tone="neutral">{course.duration}</Badge>}
        </div>
        <h3 className="mt-3 text-lg font-bold group-hover:text-brand-600">{course.title}</h3>
        {course.summary && <p className="mt-1 line-clamp-2 text-sm text-slate-600 dark:text-slate-400">{course.summary}</p>}
        <div className="mt-auto flex items-center justify-between pt-4">
          <span className="text-lg font-extrabold">{formatINR(course.price_paise)}</span>
          {course.review_count > 0 && <span className="text-sm text-slate-500">★ {course.rating} ({course.review_count})</span>}
        </div>
      </div>
    </Link>
  );
}
