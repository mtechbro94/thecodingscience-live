import { cn } from '~/lib/cn';

/** The CTS mark from the brand logo (transparent PNG, works on light and dark). @param {{ className?: string }} props */
export function LogoMark({ className }) {
  return <img src="/brand/mark-192.png" alt="" width={32} height={32} className={cn('size-8 shrink-0', className)} />;
}
