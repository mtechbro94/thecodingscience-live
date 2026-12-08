import { useEffect, useState } from 'react';
import { Moon, Sun } from 'lucide-react';
import { cn } from '~/lib/cn';

/** Light/dark mode toggle; dark is the default unless the visitor selects light. @param {{ className?: string }} [props] */
export function ThemeToggle({ className = '' } = {}) {
  const [dark, setDark] = useState(true);
  useEffect(() => {
    setDark(!document.documentElement.classList.contains('light'));
  }, []);

  const toggle = () => {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle('light', !next);
    try { localStorage.setItem('theme', next ? 'dark' : 'light'); } catch {}
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
      title={dark ? 'Switch to light mode' : 'Switch to dark mode'}
      className={cn(
        'grid size-9 place-items-center rounded-full text-slate-600 transition-colors hover:bg-slate-900/5 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/[0.07] dark:hover:text-white',
        className,
      )}
    >
      {dark ? <Sun aria-hidden="true" className="size-4" /> : <Moon aria-hidden="true" className="size-4" />}
    </button>
  );
}
