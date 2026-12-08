import { useState } from 'react';
import { Award, ChevronDown, Clapperboard, FolderOpen, Link2, MonitorPlay, Play, Video } from 'lucide-react';
import { Button } from '~/components/ui';
import { cn } from '~/lib/cn';
import { formatDate } from '~/lib/format';
import { usePointerParallax } from '~/lib/motion';
import { useI18n } from '~/i18n';

/** Where a recording lives decides its icon and neon accent (the only lesson-type data the API has). */
const PROVIDERS = /** @type {Record<string, { icon: import('lucide-react').LucideIcon, accent: string, label: string }>} */ ({
  youtube: { icon: MonitorPlay, accent: '#5487ff', label: 'YouTube' },
  vimeo: { icon: Clapperboard, accent: '#22e6d3', label: 'Vimeo' },
  zoom: { icon: Video, accent: '#a855f7', label: 'Zoom recording' },
  drive: { icon: FolderOpen, accent: '#b7ff65', label: 'Google Drive' },
  other: { icon: Link2, accent: '#9298a3', label: 'Link' },
});
export const providerMeta = (/** @type {string | null | undefined} */ p) => PROVIDERS[p ?? 'other'] ?? PROVIDERS.other;

const DONE = '#22e6d3';
/** Accent as text colour: full strength on dark, darkened enough to read on the light theme. @param {string} c */
export const inkOf = (c) => `color-mix(in srgb, ${c} var(--ink-mix, 100%), black)`;
const pad = (/** @type {number} */ n) => String(n).padStart(2, '0');

/**
 * Circular progress indicator; the stroke animates when `value` changes.
 * @param {{ value: number, size?: number, stroke?: number, color?: string, children?: import('react').ReactNode, className?: string }} props
 */
export function ProgressRing({ value, size = 44, stroke = 3, color = DONE, children, className }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  return (
    <span className={cn('relative inline-grid shrink-0 place-items-center', className)} style={{ width: size, height: size }}>
      <svg aria-hidden="true" width={size} height={size} className="absolute inset-0 -rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="currentColor" strokeOpacity="0.12" strokeWidth={stroke} />
        <circle className="ring-progress" cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round"
          strokeDasharray={c} strokeDashoffset={c * (1 - Math.min(1, Math.max(0, value)))} style={{ filter: value > 0 ? `drop-shadow(0 0 4px ${color})` : undefined }} />
      </svg>
      {children}
    </span>
  );
}

/** @param {{ className?: string }} props */
function CheckMark({ className }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
      <path className="check-draw" d="M5 12.5l4.5 4.5L19 7.5" />
    </svg>
  );
}

function NowPlayingBars() {
  return (
    <span aria-hidden="true" className="eq flex h-3.5 items-end gap-[3px]">
      <span className="w-[3px] rounded-full bg-current" style={{ height: '100%' }} />
      <span className="w-[3px] rounded-full bg-current" style={{ height: '70%' }} />
      <span className="w-[3px] rounded-full bg-current" style={{ height: '85%' }} />
    </span>
  );
}

/**
 * One recording as an interactive card. The whole card is the button that plays it.
 * @param {{ rec: any, index: number, state: 'done' | 'current' | 'next' | 'idle', done: boolean, justDone: boolean, onPlay: () => void }} props
 */
function LessonCard({ rec, index, state, done, justDone, onPlay }) {
  const { t, locale } = useI18n();
  const ref = usePointerParallax();
  const meta = providerMeta(rec.provider);
  const Icon = meta.icon;
  const accent = state === 'done' ? DONE : meta.accent;
  const status = state === 'current' ? t('dash.course.nowPlaying') : state === 'next' ? t('dash.course.upNext') : null;
  return (
    <button
      ref={/** @type {any} */ (ref)}
      type="button"
      onClick={onPlay}
      aria-current={state === 'current' ? 'true' : undefined}
      className={cn('lesson-card neu group flex w-full items-center gap-4 p-3.5 pr-4 text-left outline-none', state === 'current' && 'is-current', justDone && 'just-done')}
      style={/** @type {any} */ ({ '--accent': accent })}
    >
      <span aria-hidden="true" className="absolute inset-y-4 left-0 w-[3px] rounded-r-full transition-opacity duration-500" style={{ background: accent, boxShadow: `0 0 12px ${accent}`, opacity: state === 'idle' || state === 'next' ? 0 : 1 }} />

      <span className="neu-inset relative grid size-14 shrink-0 place-items-center rounded-[16px]">
        <span className="font-display text-lg font-medium tabular-nums tracking-[-0.04em]" style={{ color: state === 'idle' ? 'var(--ink-2)' : 'var(--ink)' }}>{pad(index + 1)}</span>
        <span aria-hidden="true" className="lesson-orb float absolute -right-2 -top-2 grid size-6 place-items-center rounded-full text-slate-950 [--float-dur:6s]" style={/** @type {any} */ ({ '--float-delay': `${index * -0.8}s` })}>
          <Icon className="size-3" strokeWidth={2.5} />
        </span>
      </span>

      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.14em]" style={{ color: status ? inkOf(accent) : 'var(--ink-2)' }}>
          {state === 'current' && <NowPlayingBars />}
          {status ?? meta.label}
        </span>
        <span className={cn('mt-1 line-clamp-2 block text-[0.95rem] font-medium leading-snug', state === 'done' && 'opacity-75')}>{rec.title}</span>
        <span className="text-ink-2 mt-1 block truncate text-xs">
          {status ? `${meta.label} · ` : ''}{rec.created_at ? t('dash.course.added', { date: formatDate(rec.created_at, locale) }) : ''}
          {done && <span className="sr-only"> {t('dash.course.watchedSr')}</span>}
        </span>
      </span>

      {done ? (
        <ProgressRing value={1} size={40} color={DONE} className="play-btn">
          <span style={{ color: inkOf(DONE) }}><CheckMark className="size-4" /></span>
        </ProgressRing>
      ) : state === 'current' ? (
        <span className="relative grid size-10 shrink-0 place-items-center">
          <span aria-hidden="true" className="spin-slow absolute inset-0 rounded-full border border-dashed [animation-duration:8s]" style={{ borderColor: accent }} />
          <span className="play-btn grid size-7 place-items-center rounded-full" style={{ background: accent, boxShadow: `0 0 16px ${accent}` }}><Play aria-hidden="true" className="ml-0.5 size-3 fill-slate-950 text-slate-950" /></span>
        </span>
      ) : (
        <span className={cn('play-btn grid size-10 shrink-0 place-items-center rounded-full', state === 'next' ? 'bg-brand-300 text-slate-950 shadow-[0_0_24px_-4px_rgb(183_255_101/0.7)]' : 'neu-inset text-ink-2 group-hover:text-[var(--ink)]')}>
          <Play aria-hidden="true" className="ml-0.5 size-4 fill-current" />
        </span>
      )}
    </button>
  );
}

/**
 * The course's recordings as a connected column of lesson cards.
 * @param {{ recordings: any[], completed: number[], current: number | null, nextUp: any, justDone: number | null, onPlay: (id: number) => void }} props
 */
export function LessonList({ recordings, completed, current, nextUp, justDone, onPlay }) {
  return (
    <ol className="stagger space-y-3">
      {recordings.map((r, i) => {
        const done = completed.includes(r.id);
        const state = r.id === current ? 'current' : done ? 'done' : r.id === nextUp?.id ? 'next' : 'idle';
        const nextDone = recordings[i + 1] && completed.includes(recordings[i + 1].id);
        return (
          <li key={r.id} className="relative">
            {i < recordings.length - 1 && (
              <span aria-hidden="true" className="absolute -bottom-3 left-[2.65rem] h-3 w-px" style={{ background: done && nextDone ? DONE : 'var(--neu-line)', boxShadow: done && nextDone ? `0 0 8px ${DONE}` : undefined }} />
            )}
            <LessonCard rec={r} index={i} state={/** @type {any} */ (state)} done={done} justDone={justDone === r.id} onPlay={() => onPlay(r.id)} />
          </li>
        );
      })}
    </ol>
  );
}

/**
 * Progress summary: ring, watched count, up-next shortcut and certificate status.
 * @param {{ done: number, total: number, nextUp: any, onContinue: () => void, certificate: any, certificateOffered: boolean }} props
 */
export function CourseProgress({ done, total, nextUp, onContinue, certificate, certificateOffered }) {
  const { t } = useI18n();
  const value = total ? done / total : 0;
  return (
    <section aria-labelledby="progress-title" className="neu relative overflow-hidden rounded-[24px] p-5">
      <div aria-hidden="true" className="absolute -right-12 -top-12 size-40 rounded-full bg-[#a855f7]/20 blur-3xl" />
      <div className="relative flex items-center gap-5">
        <ProgressRing value={value} size={88} stroke={6} color={value === 1 ? DONE : '#b7ff65'}>
          <span className="font-display text-xl font-medium tabular-nums tracking-[-0.04em]">{Math.round(value * 100)}%</span>
        </ProgressRing>
        <div className="min-w-0">
          <h2 id="progress-title" className="text-ink-2 text-[11px] font-medium uppercase tracking-[0.16em]">{t('dash.course.progressTitle')}</h2>
          <p className="font-display mt-1.5 text-lg font-medium leading-tight tracking-[-0.03em]">
            {total && done === total ? t('dash.course.allDone') : t('dash.course.watchedCount', { done, total })}
          </p>
        </div>
      </div>
      {nextUp && (
        <div className="relative mt-5 flex items-center gap-3 border-t border-[var(--neu-line)] pt-4">
          <div className="min-w-0 flex-1">
            <p className="text-ink-2 text-[11px] font-medium uppercase tracking-[0.14em]">{t('dash.course.upNext')}</p>
            <p className="mt-0.5 truncate text-sm font-medium">{nextUp.title}</p>
          </div>
          <Button size="sm" onClick={onContinue}><Play aria-hidden="true" className="size-3.5 fill-current" />{done ? t('dash.course.continue') : t('dash.course.start')}</Button>
        </div>
      )}
      {certificate ? (
        <div className="relative mt-4 flex items-center gap-3 rounded-2xl bg-[#22e6d3]/10 p-3 ring-1 ring-[#22e6d3]/30">
          <Award aria-hidden="true" className="size-5 shrink-0" style={{ color: inkOf(DONE) }} />
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium">{t('classes.certTitle')}</p>
            <p className="text-ink-2 text-xs">{t('classes.certReady')}</p>
          </div>
          <Button to={`/verify/${certificate.code}`} size="sm" variant="secondary">{t('classes.certView')}</Button>
        </div>
      ) : certificateOffered && total > 0 && (
        <p className="text-ink-2 relative mt-4 flex items-center gap-2 text-xs"><Award aria-hidden="true" className="size-4 shrink-0" />{t('classes.certEarn')}</p>
      )}
    </section>
  );
}

/**
 * Floating progress pill for small screens: ring, count and a continue shortcut.
 * @param {{ done: number, total: number, nextUp: any, onContinue: () => void }} props
 */
export function FloatingProgress({ done, total, nextUp, onContinue }) {
  const { t } = useI18n();
  if (!total) return null;
  return (
    <div className="neu fixed inset-x-3 bottom-3 z-30 flex items-center gap-3 rounded-full py-2 pl-2 pr-2 lg:hidden">
      <ProgressRing value={done / total} size={40} stroke={3.5} color={done === total ? DONE : '#b7ff65'}>
        <span className="text-[10px] font-medium tabular-nums">{done}/{total}</span>
      </ProgressRing>
      <p className="min-w-0 flex-1 truncate text-sm font-medium">{nextUp ? nextUp.title : t('dash.course.allDone')}</p>
      {nextUp && <Button size="sm" onClick={onContinue}><Play aria-hidden="true" className="size-3.5 fill-current" />{done ? t('dash.course.continue') : t('dash.course.start')}</Button>}
    </div>
  );
}

/**
 * Curriculum modules as expandable sections (the syllabus, which isn't tied to recordings).
 * @param {{ modules: any[] }} props
 */
export function CurriculumModules({ modules }) {
  const { t } = useI18n();
  const [open, setOpen] = useState(() => new Set(modules[0] ? [modules[0].id] : []));
  const flip = (/** @type {number} */ id) => setOpen((s) => { const n = new Set(s); if (n.has(id)) n.delete(id); else n.add(id); return n; });
  return (
    <ol className="stagger space-y-3">
      {modules.map((m, i) => {
        const isOpen = open.has(m.id);
        const lessons = /** @type {any[]} */ (m.lessons ?? []);
        const accent = ['#22e6d3', '#a855f7', '#5487ff', '#b7ff65'][i % 4];
        return (
          <li key={m.id} className={cn('neu overflow-hidden rounded-[22px] transition-shadow duration-500', isOpen && 'shadow-[0_0_36px_-12px_var(--glow)]')} style={/** @type {any} */ ({ '--glow': accent })}>
            <button type="button" aria-expanded={isOpen} aria-controls={`module-${m.id}`} onClick={() => flip(m.id)}
              className="flex w-full items-center gap-4 p-4 text-left sm:p-5">
              <span className="neu-inset font-display grid size-12 shrink-0 place-items-center rounded-[14px] text-base font-medium tabular-nums" style={{ color: isOpen ? inkOf(accent) : 'var(--ink-2)' }}>{pad(i + 1)}</span>
              <span className="min-w-0 flex-1">
                <span className="block font-medium leading-snug">{m.title}</span>
                <span className="text-ink-2 mt-0.5 block text-xs">{t('course.lessons', { count: lessons.length })}</span>
              </span>
              <span className="neu-inset grid size-9 shrink-0 place-items-center rounded-full">
                <ChevronDown aria-hidden="true" className={cn('size-4 transition-transform duration-500', isOpen && 'rotate-180')} style={{ color: isOpen ? inkOf(accent) : undefined }} />
              </span>
            </button>
            <div id={`module-${m.id}`} className="accordion" data-open={isOpen}>
              <div>
                {lessons.length > 0 && (
                  <ul className="relative mx-4 mb-4 space-y-1 border-l pl-5 sm:mx-5 sm:mb-5" style={{ borderColor: `${accent}55` }}>
                    {lessons.map((l, j) => (
                      <li key={j} className="text-ink-2 relative py-1.5 text-sm">
                        <span aria-hidden="true" className="absolute -left-[1.42rem] top-1/2 size-2 -translate-y-1/2 rounded-full" style={{ background: accent, boxShadow: `0 0 8px ${accent}` }} />
                        {typeof l === 'string' ? l : l.title}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
