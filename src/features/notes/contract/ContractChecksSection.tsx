/** DUMB — lo que la rutina nocturna comprobó del contrato de cada endpoint de la nota contra el servicio vivo. */
import { useTranslation } from 'react-i18next';
import { formatDateTime } from '@/utils/format';
import type { ContractCheck, ContractVerdict, EndpointContractCheck, ServiceRoutine } from '@/types/contract';
import { RoutineStrip } from './RoutineStrip';

interface ContractChecksSectionProps {
  rows: EndpointContractCheck[];
  routine: ServiceRoutine | null;
}

/** Lo que difiere y los errores primero: es lo que hay que atender. */
const VERDICT_ORDER: Record<ContractVerdict, number> = { differs: 0, error: 1, unverifiable: 2, ok: 3 };

function sortChecks(checks: ContractCheck[]): ContractCheck[] {
  return [...checks].sort((a, b) => VERDICT_ORDER[a.verdict] - VERDICT_ORDER[b.verdict]);
}

function CheckRow({ check }: { check: ContractCheck }): React.ReactElement {
  const { t } = useTranslation();
  const values = { name: check.name, documented: check.documented, observed: check.observed };

  return (
    <tr>
      <td>{t(`CONTRACT.ASPECT.${check.aspect}`)}</td>
      <td>{t(`CONTRACT.CODE.${check.code}`, { ...values, defaultValue: check.code })}</td>
      <td className={`contract-verdict contract-verdict--${check.verdict}`}>{t(`CONTRACT.VERDICT.${check.verdict}`)}</td>
    </tr>
  );
}

function EndpointBlock({ row }: { row: EndpointContractCheck }): React.ReactElement {
  const { t } = useTranslation();
  const verdict = row.status ?? 'never';

  return (
    <div className="contract-endpoint">
      <div className="contract-endpoint-head">
        <span className="cp-code">{row.method} {row.path}</span>
        <span className={`contract-verdict contract-verdict--${verdict}`}>{t(`CONTRACT.STATUS.${verdict}`)}</span>
        {row.checked_at ? (
          <span className="note-muted">{t('CONTRACT.CHECKED_AT', { date: formatDateTime(row.checked_at), url: row.base_url })}</span>
        ) : null}
        {row.is_retired ? <span className="note-muted">{t('CONTRACT.RETIRED')}</span> : null}
      </div>
      {row.checks.length > 0 ? (
        <table className="contract-table">
          <thead>
            <tr>
              <th>{t('CONTRACT.COLUMN.ASPECT')}</th>
              <th>{t('CONTRACT.COLUMN.RESULT')}</th>
              <th>{t('CONTRACT.COLUMN.VERDICT')}</th>
            </tr>
          </thead>
          <tbody>
            {sortChecks(row.checks).map((check, index) => (
              <CheckRow key={`${check.code}-${check.name}-${index}`} check={check} />
            ))}
          </tbody>
        </table>
      ) : null}
    </div>
  );
}

export function ContractChecksSection({ rows, routine }: ContractChecksSectionProps): React.ReactElement {
  const { t } = useTranslation();

  return (
    <section className="cp-card note-side contract-section">
      <h2>{t('CONTRACT.TITLE')}</h2>
      <p className="note-muted">{t('CONTRACT.INTRO')}</p>
      {routine ? <RoutineStrip routine={routine} /> : null}
      {rows.map((row) => <EndpointBlock key={row.endpoint_id} row={row} />)}
    </section>
  );
}
