import { useI18n } from '~/i18n';

/**
 * Floating "chat on WhatsApp" link (wa.me). Uses the whatsapp_number setting, falling back to the contact
 * phone; hidden when neither is set. Sits above the mobile enroll bar on course pages.
 * @param {{ number?: string | null }} props
 */
/** @param {unknown} v @returns {string} */
function firstPhone(v) {
  if (Array.isArray(v)) return firstPhone(v[0]);
  if (v && typeof v === 'object' && 'numbers' in v) return firstPhone(/** @type {{ numbers?: unknown }} */ (v).numbers);
  return String(v ?? '').split(',')[0];
}

export function WhatsAppButton({ number }) {
  const { t } = useI18n();
  const digits = firstPhone(number).replace(/\D/g, '');
  if (digits.length < 10) return null;
  const phone = digits.length === 10 ? `91${digits}` : digits; // bare Indian mobile numbers get the country code
  const href = `https://wa.me/${phone}?text=${encodeURIComponent(t('whatsapp.hello'))}`;
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" aria-label={t('whatsapp.chat')} title={t('whatsapp.chat')}
      className="print:hidden fixed bottom-24 right-4 z-40 grid size-14 place-items-center rounded-full bg-[#25D366] text-white shadow-lg ring-4 ring-white/70 transition hover:scale-105 focus-visible:outline-offset-4 lg:bottom-6 lg:right-6 dark:ring-slate-900/70">
      <svg aria-hidden="true" viewBox="0 0 24 24" className="size-7" fill="currentColor">
        <path d="M12.04 2a9.9 9.9 0 0 0-8.5 15l-1.4 5 5.1-1.3A9.9 9.9 0 1 0 12.04 2Zm0 18.1a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3a8.2 8.2 0 1 1 6.9 3.8Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.4.8 3.2.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3Z" />
      </svg>
    </a>
  );
}
