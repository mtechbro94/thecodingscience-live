import { Star } from 'lucide-react';
import { useI18n } from '~/i18n';

/** Five-star rating, read out as "4 out of 5". @param {{ rating: number, className?: string }} props */
export function Stars({ rating, className = 'size-4' }) {
  const { t } = useI18n();
  return (
    <span role="img" aria-label={t('common.outOf5', { rating })} className="inline-flex gap-0.5 text-amber-500">
      {[1, 2, 3, 4, 5].map((n) => <Star key={n} aria-hidden="true" className={className} fill={n <= Math.round(rating) ? 'currentColor' : 'none'} strokeWidth={1.75} />)}
    </span>
  );
}
