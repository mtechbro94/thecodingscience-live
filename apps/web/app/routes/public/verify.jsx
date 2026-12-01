import { useLoaderData } from 'react-router';
import { Alert, Button } from '~/components/ui';
import { formatDate } from '~/lib/format';
import { load, loadOr } from '~/lib/loaders';
import { seo } from '~/lib/seo';

/**
 * Public certificate page at /verify/:code. Anyone (an employer, say) can open the link to check a
 * certificate is genuine; the student prints it or saves it as a PDF from here. English only.
 */

/** @param {{ params: { code: string } }} args */
export async function loader({ params }) {
  const [cert, settings] = await Promise.all([
    load(`/certificates/${encodeURIComponent(params.code)}`),
    loadOr('/settings/public', { data: {} }),
  ]);
  return { cert: cert.data, company: settings.data?.company_name || 'The Coding Science' };
}

/** @param {{ data: any }} args */
export const meta = ({ data }) => (data ? [
  ...seo({ title: `Certificate ${data.cert.code}`, description: `${data.cert.name} completed ${data.cert.course_title} at ${data.company}.` }),
  { name: 'robots', content: 'noindex' },
] : []);

export default function Verify() {
  const { cert, company } = useLoaderData();
  const issued = formatDate(cert.issued_at);
  const url = `https://thecodingscience.com/verify/${cert.code}`;
  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 print:max-w-none print:p-0">
      <style>{'@media print { @page { size: A4 landscape; margin: 0 } html, body { background: #fff !important } }'}</style>
      <div className="mb-6 print:hidden">
        {cert.valid ? (
          <Alert tone="success"><strong>Verified.</strong> This certificate was issued by {company} to {cert.name} on {issued}.</Alert>
        ) : (
          <Alert tone="danger"><strong>Not valid.</strong> This certificate was revoked{cert.revoked_at ? ` on ${formatDate(cert.revoked_at)}` : ''}. Contact {company} if you think this is a mistake.</Alert>
        )}
      </div>

      {cert.valid && (
        <>
          <section aria-label="Certificate" className="relative mx-auto aspect-[1.414] w-full overflow-hidden bg-white text-slate-900 shadow-xl ring-1 ring-slate-200 print:h-screen print:aspect-auto print:shadow-none print:ring-0" style={{ printColorAdjust: 'exact', WebkitPrintColorAdjust: 'exact' }}>
            <div className="absolute inset-3 border-[3px] border-brand-600 sm:inset-5" />
            <div className="absolute inset-5 border border-accent-500/60 sm:inset-8" />
            <div className="absolute -left-24 -top-24 size-64 rounded-full bg-brand-600/10" />
            <div className="absolute -bottom-28 -right-28 size-72 rounded-full bg-accent-500/10" />
            <div className="relative flex h-full flex-col items-center justify-center px-8 py-6 text-center sm:px-16">
              <img src="/brand/mark-192.png" alt="" className="size-8 sm:size-14" />
              <p className="mt-1 text-[0.6rem] font-bold uppercase tracking-[0.3em] text-brand-700 sm:mt-2 sm:text-xs">{company}</p>
              <h1 className="mt-2 font-serif text-lg font-bold sm:mt-5 sm:text-4xl">Certificate of Completion</h1>
              <p className="mt-1 text-[0.65rem] text-slate-600 sm:mt-4 sm:text-base">This certifies that</p>
              <p className="mt-1 border-b-2 border-accent-500 px-4 pb-1 font-serif text-xl font-bold text-brand-700 sm:mt-3 sm:px-10 sm:text-5xl">{cert.name}</p>
              <p className="mt-1 text-[0.65rem] text-slate-600 sm:mt-4 sm:text-base">has successfully completed the course</p>
              <p className="mt-1 text-sm font-bold sm:mt-2 sm:text-2xl">{cert.course_title}</p>
              {cert.duration && <p className="text-[0.6rem] text-slate-500 sm:text-sm">{cert.duration}</p>}
              <div className="mt-3 grid w-full max-w-2xl grid-cols-3 items-end gap-2 text-[0.55rem] sm:mt-10 sm:gap-6 sm:text-sm">
                <div><p className="font-semibold">{issued}</p><p className="border-t border-slate-300 pt-1 text-slate-500">Date issued</p></div>
                <div><p className="font-mono font-semibold">{cert.code}</p><p className="border-t border-slate-300 pt-1 text-slate-500">Certificate ID</p></div>
                <div><p className="font-semibold">{cert.trainer_name || company}</p><p className="border-t border-slate-300 pt-1 text-slate-500">{cert.trainer_name ? 'Trainer' : 'Issued by'}</p></div>
              </div>
              <p className="mt-2 break-all text-[0.5rem] text-slate-400 sm:mt-6 sm:text-xs">Verify at {url}</p>
            </div>
          </section>
          <div className="mt-6 flex flex-wrap justify-center gap-3 print:hidden">
            <Button onClick={() => window.print()}>Download PDF</Button>
            <Button variant="secondary" onClick={() => navigator.clipboard?.writeText(url)}>Copy link</Button>
            <Button variant="secondary" to={`https://www.linkedin.com/profile/add?startTask=CERTIFICATION_NAME&name=${encodeURIComponent(cert.course_title)}&organizationName=${encodeURIComponent(company)}&certId=${cert.code}&certUrl=${encodeURIComponent(url)}`}>Add to LinkedIn</Button>
          </div>
          <p className="mt-3 text-center text-xs text-slate-500 print:hidden">In the print window, choose “Save as PDF” as the destination.</p>
        </>
      )}
    </div>
  );
}
