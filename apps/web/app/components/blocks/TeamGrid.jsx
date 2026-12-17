import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router';
import { Card } from '~/components/ui';
import { useI18n } from '~/i18n';

/** Initials for the photo placeholder, ignoring titles like "Er." @param {string} name */
export const trainerInitials = (name) => name.replace(/^(er|dr|mr|ms)\.?\s+/i, '').split(/\s+/).slice(0, 2).map((w) => w[0]).join('').toUpperCase();

/**
 * Trainers with a framed circular portrait (or initials until uploaded), name, single primary specialization,
 * and a link to their full profile page. Centered flex rows keep 5-member teams balanced.
 * @param {{ members: { id: number, slug?: string, name: string, specialization?: string | null, expertise?: string[], photo_url: string | null }[] }} props
 */
export function TeamGrid({ members }) {
  const { lp } = useI18n();
  return (
    <ul className="stagger flex flex-wrap justify-center gap-6">
      {members.map((m) => {
        const specialization = m.specialization || m.expertise?.[0] || null;
        const inner = (
          <Card className="lift flex h-full flex-col p-5">
            <div className="relative mx-auto aspect-square w-36 max-w-full shrink-0 overflow-hidden rounded-full bg-slate-200 sm:w-40 dark:bg-slate-800">
              {m.photo_url
                ? <img src={m.photo_url} alt={m.name} decoding="async" className="size-full object-cover object-top transition duration-500 ease-out group-hover:scale-[1.03]" />
                : <div aria-hidden="true" className="font-display grid size-full place-items-center text-4xl font-medium text-brand-100">{trainerInitials(m.name)}</div>}
            </div>
            <div className="mt-5 flex flex-1 items-end justify-between gap-3">
              <div className="min-w-0">
                <h3 className="text-lg font-medium leading-snug transition-colors group-hover:text-brand-700 dark:group-hover:text-brand-300">{m.name}</h3>
                {specialization && <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{specialization}</p>}
              </div>
              {m.slug && (
                <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-slate-900/[0.05] transition-colors duration-200 group-hover:bg-brand-700 group-hover:text-white dark:bg-white/[0.07]">
                  <ArrowRight aria-hidden="true" className="size-4 transition-transform duration-200 group-hover:translate-x-0.5" /><span className="sr-only">View profile</span>
                </span>
              )}
            </div>
          </Card>
        );
        return (
          <li key={m.id} className="w-full sm:w-[calc(50%-0.75rem)] lg:w-[calc(33.333%-1rem)] xl:w-[calc(20%-1.2rem)]">
            {m.slug
              ? <Link to={lp(`/trainers/${m.slug}`)} className="group block h-full">{inner}</Link>
              : inner}
          </li>
        );
      })}
    </ul>
  );
}
