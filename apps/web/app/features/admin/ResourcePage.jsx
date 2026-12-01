import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import { Button } from '~/components/ui';
import { ConfirmButton, DashHeader, DataState, DataTable, Drawer, FieldForm, ListToolbar, Pager } from '~/components/dash';
import { mutate, qs, useApi } from '~/features/dash/useApi';

/**
 * @typedef {object} ResourceConfig
 * @property {string} title
 * @property {string} subtitle
 * @property {string} api              e.g. '/admin/coupons'
 * @property {string} singular         e.g. 'coupon'
 * @property {import('~/components/dash').Column<any>[]} columns
 * @property {import('~/components/dash/FieldForm').Field[]} fields
 * @property {{ name: string, label: string, options: (string | [string, string])[] }[]} [filters]
 * @property {(row: any) => string} [href]            open a full page instead of the drawer
 * @property {(row: any) => string} [label]           drawer title for a row
 * @property {(row: any, reload: () => void) => import('react').ReactNode} [extra]  more editors under the form
 * @property {boolean} [noDelete]
 * @property {boolean} [noCreate]
 * @property {boolean} [wide]
 */

/**
 * One generic admin screen per resource (architecture §5 "Admin resource list"): search, filters,
 * table, and a side drawer to create or edit.
 * @param {{ config: ResourceConfig }} props
 */
export function ResourcePage({ config }) {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const query = Object.fromEntries(['q', 'page', 'sort', ...(config.filters ?? []).map((f) => f.name)].map((k) => [k, params.get(k)]));
  const list = useApi(`${config.api}${qs(query)}`);
  const [open, setOpen] = useState(/** @type {null | 'new' | number} */ (null));
  const detail = useApi(typeof open === 'number' ? `${config.api}/${open}` : null);
  /** @type {any[]} */
  const rows = /** @type {any} */ (list.data) ?? [];
  /** @type {any} */
  const row = detail.data;
  const close = () => setOpen(null);
  const refresh = () => { void list.reload(); void detail.reload(); };

  return (
    <>
      <DashHeader title={config.title} subtitle={config.subtitle}
        actions={!config.noCreate && <Button onClick={() => setOpen('new')}>New {config.singular}</Button>} />
      <ListToolbar filters={config.filters} />
      <DataState loading={list.loading} error={list.error} onRetry={list.reload} empty={!rows.length} emptyText={`No ${config.title.toLowerCase()} found.`}>
        <DataTable rows={rows} columns={config.columns}
          onRowClick={(r) => (config.href ? navigate(config.href(r)) : setOpen(r.id))} />
        <Pager meta={list.meta} />
      </DataState>

      <Drawer open={open === 'new'} title={`New ${config.singular}`} onClose={close} wide={config.wide}>
        <FieldForm fields={config.fields} submitLabel={`Create ${config.singular}`} onSubmit={async (body) => {
          const res = await mutate(config.api, 'POST', body);
          void list.reload();
          if (config.href) navigate(config.href(res.data));
          else setOpen(res.data.id);
        }} />
      </Drawer>

      <Drawer open={typeof open === 'number'} title={row ? config.label?.(row) ?? row.title ?? row.name ?? `#${row.id}` : 'Loading…'} onClose={close} wide={config.wide}>
        <DataState loading={detail.loading} error={detail.error} empty={!row}>
          {row && (
            <div className="space-y-8">
              <FieldForm key={`form-${row.id}`} fields={config.fields} row={row} onSubmit={async (body) => { await mutate(`${config.api}/${row.id}`, 'PATCH', body); void list.reload(); }}
                footer={!config.noDelete && (
                  <ConfirmButton onConfirm={async () => { await mutate(`${config.api}/${row.id}`, 'DELETE'); close(); void list.reload(); }}>Delete</ConfirmButton>
                )} />
              <div>{config.extra?.(row, refresh)}</div>
            </div>
          )}
        </DataState>
      </Drawer>
    </>
  );
}
