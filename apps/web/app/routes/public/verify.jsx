import { useState } from 'react';
import { useLoaderData, useNavigate } from 'react-router';
import { Alert, Button, Card, Input } from '~/components/ui';
import { CertificateTemplate, PageHeader } from '~/components/blocks';
import { formatDate } from '~/lib/format';
import { load, loadOr } from '~/lib/loaders';
import { seo } from '~/lib/seo';

/**
 * Public certificate page at /verify (lookup form) and /verify/:code (direct verification).
 * Anyone (an employer, say) can open the link to check a certificate is genuine; the student
 * prints it or saves it as a PDF from here. English only.
 */

/** @param {{ params: { code?: string } }} args */
export async function loader({ params }) {
  const settings = await loadOr('/settings/public', { data: {} });
  const s = settings.data ?? {};
  const company = s.company_name || 'The Coding Science';
  if (!params.code) {
    return { cert: null, company, cinNumber: s.cin_number || null, udyamNumber: s.udyam_number || null };
  }
  const cert = await load(`/certificates/${encodeURIComponent(params.code)}`);
  return {
    cert: cert.data,
    company,
    cinNumber: s.cin_number || null,
    udyamNumber: s.udyam_number || null,
  };
}

/** @param {{ data: any }} args */
export const meta = ({ data }) => {
  if (!data) return [];
  if (!data.cert) {
    return seo({
      title: 'Verify Certificate',
      description: `Verify an official ${data.company} course, programme, internship, or workshop certificate by its unique ID.`,
      path: '/verify',
    });
  }
  return seo({
    title: `Certificate ${data.cert.code}`,
    description: `${data.cert.name} · ${data.cert.course_title} at ${data.company}.`,
    noindex: true,
  });
};

export default function Verify() {
  const { cert, company, cinNumber, udyamNumber } = useLoaderData();
  const navigate = useNavigate();
  const [codeInput, setCodeInput] = useState('');

  if (!cert) {
    return (
      <>
        <PageHeader photo="ai-circuit" title="Verify a certificate" intro={`Enter the Certificate ID printed on any ${company} credential to verify its authenticity.`} />
        <div className="mx-auto max-w-xl px-4 py-12 sm:px-6">
          <Card className="p-6 sm:p-8">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const cleaned = codeInput.trim().toUpperCase();
                if (cleaned) navigate(`/verify/${encodeURIComponent(cleaned)}`);
              }}
              className="space-y-4"
            >
              <Input
                label="Certificate ID"
                placeholder="e.g. TCS-CC-2026-0001"
                value={codeInput}
                onChange={(e) => setCodeInput(e.target.value)}
                required
              />
              <Button type="submit" size="lg" className="w-full">Verify certificate</Button>
            </form>
          </Card>
        </div>
      </>
    );
  }

  const issued = formatDate(cert.issued_at);
  const issuedDate = cert.issued_at ? new Date(cert.issued_at) : new Date();
  const url = `https://thecodingscience.com/verify/${cert.code}`;
  const linkedInUrl = `https://www.linkedin.com/profile/add?startTask=CERTIFICATION_NAME&name=${encodeURIComponent(cert.course_title)}&organizationName=${encodeURIComponent(company)}&issueYear=${issuedDate.getUTCFullYear()}&issueMonth=${issuedDate.getUTCMonth() + 1}&certId=${encodeURIComponent(cert.code)}&certUrl=${encodeURIComponent(url)}`;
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
          <CertificateTemplate cert={cert} company={company} cinNumber={cinNumber} udyamNumber={udyamNumber} />
          <div className="mt-6 flex flex-wrap justify-center gap-3 print:hidden">
            <Button onClick={() => window.print()}>Download PDF</Button>
            <Button variant="secondary" onClick={() => navigator.clipboard?.writeText(url)}>Copy link</Button>
            <Button variant="secondary" to={linkedInUrl}>Add to LinkedIn</Button>
          </div>
          <p className="mt-3 text-center text-xs text-slate-500 print:hidden">In the print window, choose “Save as PDF” as the destination.</p>
        </>
      )}
    </div>
  );
}
