import { Link } from 'react-router';
import { cn } from '~/lib/cn';

const VARIANTS = {
  primary: 'btn-glow bg-brand-300 text-slate-950 hover:bg-brand-200',
  secondary: 'bg-white/70 text-slate-900 ring-1 ring-slate-900/10 backdrop-blur-md hover:bg-white hover:ring-slate-900/20 dark:bg-white/[0.06] dark:text-slate-100 dark:ring-white/12 dark:hover:bg-white/[0.1] dark:hover:ring-white/25',
  ghost: 'text-slate-700 hover:bg-slate-900/5 dark:text-slate-300 dark:hover:bg-white/[0.06] dark:hover:text-white',
  danger: 'bg-danger text-white hover:brightness-110',
  // On dark spotlight surfaces.
  light: 'btn-glow bg-brand-300 text-slate-950 hover:bg-brand-200',
  outlineLight: 'bg-white/[0.06] text-white ring-1 ring-white/15 backdrop-blur-md hover:bg-white/[0.12] hover:ring-white/30',
};
const SIZES = { sm: 'h-8 px-3.5 text-sm', md: 'h-10 px-5 text-sm', lg: 'h-13 px-7 text-[0.95rem]' };

/**
 * Button, or a router Link styled as one when `to` is given.
 * @param {{ variant?: keyof typeof VARIANTS, size?: keyof typeof SIZES, to?: string, className?: string } & import('react').ButtonHTMLAttributes<HTMLButtonElement>} props
 */
export function Button({ variant = 'primary', size = 'md', to, className, ...rest }) {
  const hidesItself = /(^|\s)hidden(\s|$)/.test(className ?? '');
  const classes = cn(
    !hidesItself && 'inline-flex',
    'items-center justify-center gap-2 rounded-full font-medium tracking-[-0.01em] transition-all duration-300 ease-out active:scale-[0.97] disabled:pointer-events-none disabled:opacity-50',
    VARIANTS[variant],
    SIZES[size],
    className,
  );
  if (to) return <Link to={to} className={classes}>{rest.children}</Link>;
  return <button type="button" className={classes} {...rest} />;
}
