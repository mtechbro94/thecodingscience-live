import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router';
import { Card } from '~/components/ui';
import { useI18n } from '~/i18n';

/** Initials for the photo placeholder, ignoring titles like "Er." @param {string} name */
export const trainerInitials = (name) => name.replace(/^(er|dr|mr|ms)\.?\s+/i, '').split(/\s+/).slice(0, 2).map((w) => w[0]).join('').toUpperCase();

/**
 * Trainers with a photo (or initials until one is uploaded), name, single primary specialization,
 * and a link to their full profile page. Centered flex rows keep 5-member teams balanced.
 * @param {{ members: { id: number, slug?: string, name: string, specialization?: string | null, expertise?: string[], photo_url: string | null }[] }} props
 */
export function TeamGrid({ members }) {
  const { lp } = useI18n();
  return (
    <ul className="flex flex-wrap justify-center gap-6">
      {members.map((m) => {
        const specialization = m.specialization || m.expertise?.[0] || null;
        const inner = (
          <Card className="flex h-full flex-col overflow-hidden p-0 transition duration-300 hover:-translate-y-1 hover:shadow-lg">
            <div className="relative aspect-[5/4] w-full overflow-hidden bg-slate-100 dark:bg-slate-800">
              {m.photo_url
                ? <img src={m.photo_url} alt={m.name} loading="lazy" decoding="async" className="size-full object-cover object-top transition duration-500 group-hover:scale-[1.03]" />
                : <div aria-hidden="true" className="grid size-full place-items-center bg-gradient-to-br from-brand-700 to-brand-900 text-5xl font-extrabold tracking-wide text-white/90">{trainerInitials(m.name)}</div>}
            </div>
            <div className="flex flex-1 flex-col p-5">
              <h3 className="text-lg font-bold group-hover:text-brand-600 dark:group-hover:text-brand-300">{m.name}</h3>
              {specialization && (
                <p className="mt-1 text-sm font-medium text-slate-600 dark:text-slate-400">{specialization}</p>
              )}
              {m.slug && (
                <p className="mt-auto inline-flex items-center gap-1 pt-4 text-sm font-semibold text-brand-600 group-hover:gap-2 dark:text-brand-300">
                  View profile <ArrowRight aria-hidden="true" className="size-4 transition-all" />
                </p>
              )}
            </div>
          </Card>
        );
        return (
          <li key={m.id} className="w-full sm:w-[calc(50%-0.75rem)] lg:w-[calc(33.333%-1rem)]">
            {m.slug
              ? <Link to={lp(`/trainers/${m.slug}`)} className="group block h-full">{inner}</Link>
              : inner}
          </li>
        );
      })}
    </ul>
  );
}
