import { Link } from 'react-router';
import { cn } from '~/lib/cn';

const VARIANTS = {
  primary: 'bg-brand-700 text-white hover:bg-brand-800 dark:bg-brand-300 dark:text-slate-950 dark:hover:bg-brand-200',
  secondary: 'bg-white text-slate-900 ring-1 ring-slate-900/15 hover:ring-slate-900/35 dark:bg-white/[0.06] dark:text-slate-100 dark:ring-white/15 dark:hover:ring-white/30',
  ghost: 'text-slate-700 hover:bg-slate-900/5 dark:text-slate-300 dark:hover:bg-white/[0.06] dark:hover:text-white',
  danger: 'bg-danger text-white hover:brightness-110',
  // On dark bands (footer, CTA): a light button.
  light: 'bg-slate-50 text-slate-950 hover:bg-white',
  outlineLight: 'text-white ring-1 ring-white/30 hover:bg-white/10 hover:ring-white/50',
};
const SIZES = { sm: 'h-8 px-3.5 text-sm', md: 'h-10 px-5 text-sm', lg: 'h-12 px-6 text-[0.95rem]' };

/**
 * Button, or a router Link styled as one when `to` is given.
 * @param {{ variant?: keyof typeof VARIANTS, size?: keyof typeof SIZES, to?: string, className?: string } & import('react').ButtonHTMLAttributes<HTMLButtonElement>} props
 */
export function Button({ variant = 'primary', size = 'md', to, className, ...rest }) {
  const hidesItself = /(^|\s)hidden(\s|$)/.test(className ?? '');
  const classes = cn(
    !hidesItself && 'inline-flex',
    'items-center justify-center gap-2 rounded-lg font-medium transition-colors duration-200 active:translate-y-px disabled:pointer-events-none disabled:opacity-50',
    VARIANTS[variant],
    SIZES[size],
    className,
  );
  if (to) return <Link to={to} className={classes}>{rest.children}</Link>;
  return <button type="button" className={classes} {...rest} />;
}
