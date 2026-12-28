/** DUMB — «Requisitos y efectos»: lo que el endpoint exige y provoca, en filas legibles. */
import { useTranslation } from 'react-i18next';
import type { RequirementRow } from '@/utils/endpointDoc';

const LABEL: Record<RequirementRow['kind'], string> = {
  auth: 'UX.EPD_AUTH',
  preconditions: 'UX.EPD_PRECONDITIONS',
  effects: 'UX.EPD_EFFECTS',
  idempotent: 'UX.EPD_IDEMPOTENT',
  other: '',
};

interface EndpointRequirementsProps {
  rows: RequirementRow[];
}

export function EndpointRequirements({ rows }: EndpointRequirementsProps): React.ReactElement {
  const { t } = useTranslation();
  return (
    <dl className="epd-requirements">
      {rows.map((row) => (
        <div key={row.key}>
          <dt>{row.kind === 'other' ? row.key : t(LABEL[row.kind])}</dt>
          <dd>
            {row.kind === 'idempotent' ? (
              t(row.flag ? 'UX.EPD_IDEMPOTENT_YES' : 'UX.EPD_IDEMPOTENT_NO')
            ) : row.values.length === 1 ? (
              row.values[0]
            ) : (
              <ul>{row.values.map((value) => <li key={value}>{value}</li>)}</ul>
            )}
          </dd>
        </div>
      ))}
    </dl>
  );
}
