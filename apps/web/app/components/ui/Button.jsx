import { Link } from 'react-router';
import { cn } from '~/lib/cn';

const VARIANTS = {
  primary: 'bg-brand-600 text-white shadow-sm hover:bg-brand-700 ring-1 ring-inset ring-brand-700/20',
  secondary: 'bg-white text-slate-900 ring-1 ring-slate-200 shadow-[0_1px_2px_rgba(15,23,42,0.04)] hover:bg-slate-50 hover:ring-slate-300 dark:bg-slate-900 dark:text-slate-100 dark:ring-slate-700 dark:hover:bg-slate-800',
  ghost: 'text-slate-700 hover:bg-slate-100/90 dark:text-slate-300 dark:hover:bg-slate-800/80',
  danger: 'bg-danger text-white hover:bg-red-600',
  // On dark photo or brand backgrounds.
  light: 'bg-white text-slate-950 shadow-sm hover:bg-brand-50',
  outlineLight: 'bg-white/10 text-white ring-1 ring-white/25 backdrop-blur-sm hover:bg-white/20',
};
const SIZES = { sm: 'h-8 px-3 text-sm', md: 'h-10 px-4 text-sm', lg: 'h-12 px-6 text-base' };

/**
 * Button, or a router Link styled as one when `to` is given.
 * @param {{ variant?: keyof typeof VARIANTS, size?: keyof typeof SIZES, to?: string, className?: string } & import('react').ButtonHTMLAttributes<HTMLButtonElement>} props
 */
export function Button({ variant = 'primary', size = 'md', to, className, ...rest }) {
  const hidesItself = /(^|\s)hidden(\s|$)/.test(className ?? '');
  const classes = cn(
    !hidesItself && 'inline-flex',
    'items-center justify-center gap-2 rounded-xl font-semibold transition-all duration-150 active:scale-[0.985] disabled:pointer-events-none disabled:opacity-50',
    VARIANTS[variant],
    SIZES[size],
    className,
  );
  if (to) return <Link to={to} className={classes}>{rest.children}</Link>;
  return <button type="button" className={classes} {...rest} />;
}
