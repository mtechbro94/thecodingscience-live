import { DashHeader, DataState } from '~/components/dash';
import { mutate, useApi } from '~/features/dash/useApi';
import { JsonMapEditor } from '~/features/admin/JsonMapEditor';

/** Site settings (contact details, socials…). contact_email, contact_phone, support_email, address, socials, whatsapp_number and company_name are public. */
export default function AdminSettings() {
  const { data, loading, error, reload } = useApi('/admin/settings');
  return (
    <>
      <DashHeader title="Settings" subtitle="contact_email, contact_phone, support_email, address, socials, whatsapp_number (the WhatsApp chat button) and company_name (legal pages) appear on the public site." />
      <DataState loading={loading} error={error} onRetry={reload} empty={!data}>
        {data ? <JsonMapEditor value={/** @type {any} */ (data)} keyPattern={/^[a-z0-9_]{1,60}$/} keyHint="lowercase letters, numbers, _" onSave={async (changes) => { await mutate('/admin/settings', 'PUT', changes); }} /> : null}
      </DataState>
    </>
  );
}
