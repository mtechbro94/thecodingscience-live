import { Check } from 'lucide-react';
import { Card } from '~/components/ui';

/** Initials for the photo placeholder, ignoring titles like "Er." @param {string} name */
const initials = (name) => name.replace(/^(er|dr|mr|ms)\.?\s+/i, '').split(/\s+/).slice(0, 2).map((w) => w[0]).join('').toUpperCase();

/**
 * Trainers with a photo (or initials until one is uploaded), name and areas of expertise.
 * @param {{ members: { id: number, name: string, expertise: string[], photo_url: string | null }[] }} props
 */
export function TeamGrid({ members }) {
  return (
    <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {members.map((m) => (
        <li key={m.id}>
          <Card className="h-full overflow-hidden p-0">
            {m.photo_url
              ? <img src={m.photo_url} alt={m.name} loading="lazy" decoding="async" className="aspect-[4/3] w-full bg-slate-100 object-cover object-top dark:bg-slate-800" />
              : <div aria-hidden="true" className="grid aspect-[4/3] w-full place-items-center bg-gradient-to-br from-brand-700 to-brand-900 text-5xl font-extrabold tracking-wide text-white/90">{initials(m.name)}</div>}
            <div className="p-5">
              <h3 className="text-lg font-bold">{m.name}</h3>
              <ul className="mt-3 space-y-1.5 text-sm text-slate-600 dark:text-slate-400">
                {m.expertise.map((e) => (
                  <li key={e} className="flex gap-2"><Check aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-brand-600 dark:text-brand-300" strokeWidth={2.5} />{e}</li>
                ))}
              </ul>
            </div>
          </Card>
        </li>
      ))}
    </ul>
  );
}
