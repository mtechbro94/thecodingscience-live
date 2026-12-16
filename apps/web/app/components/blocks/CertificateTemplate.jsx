import { useId } from 'react';
import { formatDate } from '~/lib/format';
import { cn } from '~/lib/cn';

/**
 * Metadata and wording for all 5 official certificate templates.
 * Matches the 5 templates: Course Completion, Internship Completion, Program Completion,
 * Appreciation, and Participation.
 */
export const CERTIFICATE_TEMPLATE_META = /** @type {const} */ ({
  course: {
    label: 'Course Completion',
    subtitle: 'O F  C O U R S E  C O M P L E T I O N',
    lead: 'This certificate is proudly presented to',
    context: () => 'for successfully completing the course',
    codePrefix: 'TCS-CC',
  },
  internship: {
    label: 'Internship Completion',
    subtitle: 'O F  I N T E R N S H I P  C O M P L E T I O N',
    lead: 'This is to certify that',
    context: (/** @type {string} */ company) => `has successfully completed an internship with ${company} as`,
    codePrefix: 'TCS-IN',
  },
  program: {
    label: 'Program Completion',
    subtitle: 'O F  P R O G R A M  C O M P L E T I O N',
    lead: 'This certificate is proudly presented to',
    context: () => 'for successfully completing all required courses in the program',
    codePrefix: 'TCS-PC',
  },
  appreciation: {
    label: 'Appreciation',
    subtitle: 'O F  A P P R E C I A T I O N',
    lead: 'This certificate is presented with gratitude to',
    context: () => 'in recognition of outstanding contribution and dedication to',
    codePrefix: 'TCS-AP',
  },
  participation: {
    label: 'Participation',
    subtitle: 'O F  P A R T I C I P A T I O N',
    lead: 'This certificate is presented to',
    context: () => 'for active participation in',
    codePrefix: 'TCS-PA',
  },
});

/** Decorative corner bracket matching the gold/navy/red PPT frame. @param {{ className?: string }} props */
function CornerFlourish({ className }) {
  return (
    <svg viewBox="0 0 80 80" aria-hidden="true" className={cn('pointer-events-none absolute size-[6.2cqw]', className)}>
      <path d="M2 74 V2 H74" fill="none" stroke="#B69643" strokeWidth="2.2" />
      <path d="M12 60 V22 Q12 12 22 12 H60" fill="none" stroke="#183A8A" strokeWidth="1.6" />
      <path d="M20 44 V26 Q20 20 26 20 H44" fill="none" stroke="#B69643" strokeWidth="1.2" />
      <circle cx="12" cy="64" r="3" fill="#DC2626" />
      <circle cx="64" cy="12" r="3" fill="#DC2626" />
      <circle cx="20" cy="48" r="2.2" fill="#B69643" />
      <circle cx="48" cy="20" r="2.2" fill="#B69643" />
    </svg>
  );
}

/** TCS header logo lockup (monogram + wordmark) matching the PPT top header. @param {{ watermark?: boolean }} props */
function TcsCertificateLogo({ watermark = false }) {
  return (
    <div className={cn('inline-flex items-center gap-[1.3cqw]', watermark && 'scale-[3.1] opacity-[0.065] select-none')}>
      <svg viewBox="0 0 84 68" aria-hidden="true" className="h-[4.6cqw] w-auto">
        <path d="M40 8 C18 8 6 20 6 38 C6 54 18 62 34 62 C38 62 41 61 44 60 L41 52 C38 53 36 53.5 34 53.5 C23 53.5 16 47.5 16 38 C16 26 24 17 40 17 L48 17 L52 8 Z" fill="#0B2D7A" />
        <path d="M36 17 L27 56 L36 56 L45 17 Z" fill="#0B2D7A" />
        <path d="M62 24 C51 24 44 30 44 38 C44 45 49 49 57 51 C63 52.5 66 54.5 66 57.5 C66 60.5 62 62.5 56 62.5 C50 62.5 45 60.5 41 58 L38 64 C43 66.5 49 68 56 68 C68 68 76 62 76 54 C76 47 70 43 61 41 C55 39.5 53 38 53 35.5 C53 32.5 56 30.5 61 30.5 C66 30.5 70 32 73 33.5 L76 27 C72 25 67 24 62 24 Z" fill="#D91B24" />
      </svg>
      <div className="h-[4.1cqw] w-[0.12cqw] bg-slate-300" />
      <div className="text-left leading-[1.02]">
        <p className="text-[0.72cqw] font-semibold tracking-[0.22em] text-slate-500">THE</p>
        <p className="text-[1.6cqw] font-extrabold tracking-tight text-[#071D52]">Coding</p>
        <p className="text-[1.6cqw] font-extrabold tracking-tight text-[#D91B24]">Science</p>
      </div>
    </div>
  );
}

/** Blue scalloped seal with gold ribbons and unique SVG path IDs. @param {{ year: number }} props */
function ExcellenceSeal({ year }) {
  const uid = useId().replace(/:/g, '');
  const topId = `seal-top-${uid}`;
  const botId = `seal-bot-${uid}`;
  const points = Array.from({ length: 20 }, (_, i) => {
    const a = (i * Math.PI) / 10;
    const r = i % 2 === 0 ? 46 : 40;
    return `${50 + r * Math.cos(a)},${50 + r * Math.sin(a)}`;
  }).join(' ');
  return (
    <svg viewBox="0 0 100 124" aria-hidden="true" className="h-[10.4cqw] w-auto shrink-0">
      <polygon points="34,76 24,120 38,110 47,120 49,78" fill="#B69032" />
      <polygon points="66,76 76,120 62,110 53,120 51,78" fill="#C49D3B" />
      <polygon points={points} fill="#0F44C5" />
      <circle cx="50" cy="50" r="35" fill="#0B1E4E" stroke="#F8FAFC" strokeWidth="1.5" />
      <circle cx="50" cy="50" r="24" fill="none" stroke="#93C5FD" strokeOpacity="0.45" strokeWidth="0.9" />
      <defs>
        <path id={topId} d="M 21,50 A 29,29 0 1,1 79,50" />
        <path id={botId} d="M 80,52 A 30,30 0 1,1 20,52" />
      </defs>
      <text fill="#F8FAFC" fontSize="6.1" fontWeight="700" letterSpacing="1.1">
        <textPath href={`#${topId}`} startOffset="50%" textAnchor="middle">★ THE CODING SCIENCE ★</textPath>
      </text>
      <text fill="#FCD34D" fontSize="5.8" fontWeight="700" letterSpacing="0.9">
        <textPath href={`#${botId}`} startOffset="50%" textAnchor="middle">CERTIFIED EXCELLENCE</textPath>
      </text>
      <text x="50" y="49" textAnchor="middle" fill="#FCD34D" fontSize="13.5" fontWeight="700" fontFamily="monospace">&lt;/&gt;</text>
      <text x="50" y="61" textAnchor="middle" fill="#F8FAFC" fontSize="7.2" fontWeight="700" letterSpacing="1.2">{year}</text>
    </svg>
  );
}

/** Vector signatures styled after the 3 leadership signatures in the PPT. @param {{ who: 'aaqib' | 'aamir' | 'muzamil' }} props */
function SignatureSvg({ who }) {
  if (who === 'aaqib') {
    return (
      <svg viewBox="0 0 180 64" aria-hidden="true" className="mx-auto h-[4.3cqw] w-auto">
        <path d="M36 52 C42 26 52 10 58 10 C62 10 56 44 50 56 M34 36 C48 28 66 20 82 14 C72 28 60 44 68 48 C78 52 106 32 142 28" fill="none" stroke="#0B2260" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  if (who === 'aamir') {
    return (
      <svg viewBox="0 0 210 64" aria-hidden="true" className="mx-auto h-[4.3cqw] w-auto">
        <path d="M18 54 C46 32 76 12 96 10 C82 28 68 44 60 52 M42 38 C72 30 112 20 154 22 C132 32 96 42 74 44 C92 42 128 36 168 38 M96 34 C104 30 112 36 120 32" fill="none" stroke="#0B2260" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 210 64" aria-hidden="true" className="mx-auto h-[4.3cqw] w-auto">
      <path d="M24 38 C28 18 34 12 36 22 C38 32 44 14 48 20 C52 28 54 34 64 32 C72 30 78 24 84 32 C90 22 96 36 104 28 C112 10 116 6 116 32 C116 42 126 30 138 28 M76 48 C96 34 110 24 114 46 C122 40 132 42 142 38 C150 36 158 44 166 36" fill="none" stroke="#0B2260" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/**
 * Renders one of the 5 official certificate templates (Course, Internship, Program, Appreciation,
 * Participation) in an A4-landscape container with container-query scaling for screen and print.
 *
 * @param {{
 *   cert: {
 *     code: string,
 *     kind?: string | null,
 *     name: string,
 *     course_title?: string | null,
 *     title?: string | null,
 *     track_label?: string | null,
 *     domain?: string | null,
 *     duration?: string | null,
 *     period?: string | null,
 *     venue?: string | null,
 *     trainer_name?: string | null,
 *     qr_data_url?: string | null,
 *     issued_at?: string | Date | null,
 *   },
 *   company?: string,
 *   cinNumber?: string | null,
 *   udyamNumber?: string | null,
 *   className?: string,
 * }} props
 */
export function CertificateTemplate({ cert, company = 'The Coding Science', cinNumber, udyamNumber, className }) {
  const kind = /** @type {keyof typeof CERTIFICATE_TEMPLATE_META} */ (
    cert.kind && cert.kind in CERTIFICATE_TEMPLATE_META ? cert.kind : 'course'
  );
  const tpl = CERTIFICATE_TEMPLATE_META[kind];
  const issuedDate = cert.issued_at ? formatDate(cert.issued_at) : formatDate(new Date());
  const issuedYear = cert.issued_at ? new Date(cert.issued_at).getFullYear() : new Date().getFullYear();
  const subject = cert.course_title || cert.title || '';
  const period = cert.duration || cert.period || '';
  const nameSize = cert.name.length > 28 ? 'text-[2.65cqw]' : cert.name.length > 21 ? 'text-[3.05cqw]' : 'text-[3.45cqw]';
  const subjectSize = subject.length > 52 ? 'text-[1.85cqw]' : subject.length > 36 ? 'text-[2.1cqw]' : 'text-[2.4cqw]';

  /** @type {{ label: string, value: string }[]} */
  const metaItems = [];
  if (kind === 'course') {
    if (cert.track_label) metaItems.push({ label: 'Track', value: cert.track_label });
    if (period) metaItems.push({ label: 'Duration', value: period });
    if (cert.trainer_name) metaItems.push({ label: 'Mentor', value: cert.trainer_name });
    metaItems.push({ label: 'Completed on', value: issuedDate });
  } else if (kind === 'internship') {
    if (cert.domain) metaItems.push({ label: 'Domain', value: cert.domain });
    if (period) metaItems.push({ label: 'Internship Period', value: period });
    metaItems.push({ label: 'Issued on', value: issuedDate });
  } else if (kind === 'program') {
    if (cert.track_label) metaItems.push({ label: 'Track', value: cert.track_label });
    if (period) metaItems.push({ label: 'Program length', value: period });
    metaItems.push({ label: 'Completed on', value: issuedDate });
  } else if (kind === 'appreciation') {
    if (cert.domain) metaItems.push({ label: 'Role', value: cert.domain });
    if (period) metaItems.push({ label: 'Period', value: period });
    metaItems.push({ label: 'Presented on', value: issuedDate });
  } else {
    metaItems.push({ label: 'Venue', value: cert.venue || 'Online' });
    if (period) metaItems.push({ label: 'Duration', value: period });
    metaItems.push({ label: 'Date', value: issuedDate });
  }

  return (
    <section
      aria-label={`${tpl.label} Certificate`}
      className={cn(
        '@container relative mx-auto aspect-[297/210] w-full overflow-hidden bg-[#061848] p-[2.1%] text-slate-900 shadow-2xl print:fixed print:inset-0 print:z-50 print:h-full print:w-full print:aspect-auto print:shadow-none',
        className,
      )}
      style={{ printColorAdjust: 'exact', WebkitPrintColorAdjust: 'exact' }}
    >
      <div className="relative flex h-full w-full flex-col justify-between overflow-hidden bg-[#FCFBF6] px-[6%] py-[3.6%] text-center">
        {/* Double gold frame + 4 decorative corner brackets */}
        <div className="pointer-events-none absolute inset-[1.2cqw] border-[0.16cqw] border-[#B69643]" />
        <div className="pointer-events-none absolute inset-[2cqw] border-[0.09cqw] border-[#D1B872]" />
        <CornerFlourish className="left-[1.2cqw] top-[1.2cqw]" />
        <CornerFlourish className="right-[1.2cqw] top-[1.2cqw] rotate-90" />
        <CornerFlourish className="bottom-[1.2cqw] right-[1.2cqw] rotate-180" />
        <CornerFlourish className="bottom-[1.2cqw] left-[1.2cqw] -rotate-90" />

        {/* Subtle centered brand watermark */}
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <TcsCertificateLogo watermark />
        </div>

        {/* Top logo */}
        <div className="relative z-10 flex justify-center pt-[0.3cqw]">
          <TcsCertificateLogo />
        </div>

        {/* Center certificate body */}
        <div className="relative z-10 flex flex-1 flex-col items-center justify-center">
          <h1 className="font-sans text-[4.4cqw] font-extrabold leading-none tracking-tight text-[#071A4B]">Certificate</h1>
          <p className="mt-[0.75cqw] whitespace-pre text-[1.22cqw] font-bold tracking-[0.28em] text-[#8A702E]">{tpl.subtitle}</p>
          <p className="mt-[1.3cqw] text-[1.4cqw] italic text-slate-700">{tpl.lead}</p>

          <div className="mt-[0.7cqw] w-[66%] border-b-[0.13cqw] border-[#B69643] pb-[0.55cqw]">
            <p className={cn('font-semibold leading-[1.12] tracking-tight text-[#1245B5]', nameSize)}>{cert.name}</p>
          </div>

          <p className="mt-[1.2cqw] text-[1.32cqw] text-slate-700">{tpl.context(company)}</p>
          <p className={cn('mt-[0.5cqw] max-w-[84%] font-extrabold leading-[1.15] text-[#071A4B]', subjectSize)}>{subject}</p>

          <div className="mt-[1.45cqw] flex flex-wrap items-center justify-center gap-x-[2.4cqw] gap-y-[0.45cqw] text-[1.18cqw] text-slate-600">
            {metaItems.map((m) => (
              <p key={m.label}>
                <span>{m.label}: </span>
                <strong className="font-bold text-[#071A4B]">{m.value}</strong>
              </p>
            ))}
          </div>

          <div className="mt-[1.1cqw] space-y-[0.2cqw] text-[0.92cqw] text-slate-600">
            {cinNumber || udyamNumber ? (
              <>
                <p>
                  <strong className="font-bold text-[#071A4B]">{company}</strong>
                  {cinNumber ? ' · Registered under the Companies Act, 2013, Ministry of Corporate Affairs, Government of India' : ''}
                </p>
                <p>
                  {cinNumber && <>CIN: <strong className="font-bold text-[#071A4B]">{cinNumber}</strong></>}
                  {cinNumber && udyamNumber && ' · '}
                  {udyamNumber && <>Registered MSME (Udyam), Ministry of MSME, Govt. of India · Udyam Reg. No.: <strong className="font-bold text-[#071A4B]">{udyamNumber}</strong></>}
                </p>
              </>
            ) : (
              <p>
                <strong className="font-bold text-[#071A4B]">{company}</strong>
                {' · School of Technology & AI Innovations · Jammu & Kashmir, India'}
              </p>
            )}
          </div>
        </div>

        {/* Bottom signatures, seal, QR, and verification ID */}
        <div className="relative z-10">
          <div className="grid grid-cols-[1fr_auto_1fr_1fr] items-end gap-[2cqw] px-[2cqw]">
            <div className="text-center">
              <SignatureSvg who="aaqib" />
              <div className="border-t-[0.1cqw] border-[#0B2260]/60 pt-[0.45cqw]">
                <p className="text-[1.22cqw] font-extrabold text-[#071A4B]">Er. Aaqib Rashid</p>
                <p className="text-[0.86cqw] font-bold tracking-[0.1em] text-[#8A702E]">CHIEF EXECUTIVE OFFICER</p>
              </div>
            </div>

            <div className="flex justify-center px-[0.4cqw]">
              <ExcellenceSeal year={issuedYear} />
            </div>

            <div className="text-center">
              <SignatureSvg who="aamir" />
              <div className="border-t-[0.1cqw] border-[#0B2260]/60 pt-[0.45cqw]">
                <p className="text-[1.22cqw] font-extrabold text-[#071A4B]">Aamir Hameed Mir</p>
                <p className="text-[0.86cqw] font-bold tracking-[0.1em] text-[#8A702E]">CHIEF OPERATING OFFICER</p>
              </div>
            </div>

            <div className="text-center">
              <SignatureSvg who="muzamil" />
              <div className="border-t-[0.1cqw] border-[#0B2260]/60 pt-[0.45cqw]">
                <p className="text-[1.22cqw] font-extrabold text-[#071A4B]">Muzamil Aslam</p>
                <p className="text-[0.86cqw] font-bold tracking-[0.1em] text-[#8A702E]">MANAGING DIRECTOR</p>
              </div>
            </div>
          </div>

          <div className="mt-[0.7cqw] flex items-center justify-between gap-[2cqw] px-[2cqw] text-[0.94cqw] font-semibold text-slate-700">
            <span className="font-mono">Certificate ID: {cert.code}</span>
            <div className="flex items-center gap-[0.8cqw]">
              <span className="whitespace-nowrap text-[0.88cqw] text-slate-600">thecodingscience.com/verify/{cert.code}</span>
              {cert.qr_data_url && (
                <img
                  src={cert.qr_data_url}
                  alt={`QR code to verify ${cert.code}`}
                  className="size-[4.2cqw] rounded-[0.3cqw] border border-[#B69643]/60 bg-[#FCFBF6] p-[0.15cqw]"
                />
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
