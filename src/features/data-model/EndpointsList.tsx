/** DUMB — endpoints vigentes que alcanzan un modelo. El acceso es una heurística por método HTTP. */
import { useTranslation } from 'react-i18next';
import { MethodBadge } from '@/components/common/MethodBadge';
import type { ModelEndpoint } from '@/types/datamodel';

export function EndpointsList({ endpoints }: { endpoints: readonly ModelEndpoint[] }): React.ReactElement {
  const { t } = useTranslation();
  if (endpoints.length === 0) return <p className="dm-muted">{t('DATAMODEL.NO_ENDPOINTS')}</p>;
  return (
    <div className="dm-scroll">
      <table className="dm-table">
        <thead>
          <tr>
            <th scope="col">{t('DATAMODEL.ENDPOINT_METHOD')}</th>
            <th scope="col">{t('DATAMODEL.ENDPOINT_PATH')}</th>
            <th scope="col">{t('DATAMODEL.ENDPOINT_ENV')}</th>
            <th scope="col">{t('DATAMODEL.ENDPOINT_ACCESS')}</th>
          </tr>
        </thead>
        <tbody>
          {endpoints.map((endpoint, index) => (
            <tr key={`${endpoint.method}.${endpoint.path}.${endpoint.environment}.${index}`}>
              <td><MethodBadge method={endpoint.method} /></td>
              <td className="cp-code">{endpoint.path}</td>
              <td>{endpoint.environment}</td>
              <td title={t('DATAMODEL.ACCESS_HEURISTIC')}>{t(`DATAMODEL.ACCESS.${endpoint.access}`)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="dm-muted">{t('DATAMODEL.ACCESS_HEURISTIC')}</p>
    </div>
  );
}
