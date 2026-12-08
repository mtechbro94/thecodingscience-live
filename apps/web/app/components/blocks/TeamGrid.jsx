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
          <Card className="lift flex h-full flex-col p-2">
            <div className="relative aspect-[4/5] shrink-0 overflow-hidden rounded-[16px] bg-slate-900">
              {m.photo_url
                ? <img src={m.photo_url} alt={m.name} loading="lazy" decoding="async" className="size-full object-cover object-top grayscale-[35%] transition duration-700 ease-out group-hover:scale-[1.04] group-hover:grayscale-0" />
                : <div aria-hidden="true" className="font-display grid size-full place-items-center bg-[radial-gradient(circle_at_30%_20%,rgb(183_255_101/0.35),transparent_60%)] text-5xl font-medium text-white/85">{trainerInitials(m.name)}</div>}
              <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/60 to-transparent" />
            </div>
            <div className="flex flex-1 items-end justify-between gap-3 px-3 pb-3 pt-4">
              <div>
                <h3 className="text-lg font-medium transition-colors group-hover:text-brand-700 dark:group-hover:text-brand-300">{m.name}</h3>
                {specialization && <p className="mt-0.5 text-sm text-slate-600 dark:text-slate-400">{specialization}</p>}
              </div>
              {m.slug && (
                <span className="grid size-9 shrink-0 place-items-center rounded-full bg-slate-900/[0.05] transition-all duration-300 group-hover:bg-brand-300 group-hover:text-slate-950 dark:bg-white/[0.07]">
                  <ArrowRight aria-hidden="true" className="size-4 -rotate-45 transition-transform duration-300 group-hover:rotate-0" /><span className="sr-only">View profile</span>
                </span>
              )}
            </div>
          </Card>
        );
        return (
          <li key={m.id} className="w-full sm:w-[calc(50%-0.75rem)] lg:w-[calc(25%-1.125rem)]">
            {m.slug
              ? <Link to={lp(`/trainers/${m.slug}`)} className="group block h-full">{inner}</Link>
              : inner}
          </li>
        );
      })}
    </ul>
  );
}
