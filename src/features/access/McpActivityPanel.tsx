/** SMART — pestaña «Actividad»: la bitácora de uso del MCP, por actor («Quién lo usa») o llamada a llamada («Detalle»). */
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Segmented } from '@/components/common/Segmented';
import { ACTIVITY_WINDOWS, DEFAULT_ACTIVITY_DAYS } from '@/utils/mcpAdmin';
import { McpDetailView } from './McpDetailView';
import { McpWhoView } from './McpWhoView';

type ActivityView = 'who' | 'detail';
const VIEWS: readonly ActivityView[] = ['who', 'detail'];

export function McpActivityPanel(): React.ReactElement {
  const { t } = useTranslation();
  const [view, setView] = useState<ActivityView>('who');
  const [days, setDays] = useState<number>(DEFAULT_ACTIVITY_DAYS);

  return (
    <section className="cp-card">
      <div className="cp-card-head" style={{ flexWrap: 'wrap', gap: 'var(--cp-sp-3)' }}>
        <h2 style={{ fontSize: 14 }}>{t('MCP_ADMIN.ACTIVITY_TITLE')}</h2>
        <div style={{ marginLeft: 'auto', display: 'flex', gap: 'var(--cp-sp-3)', flexWrap: 'wrap' }}>
          <Segmented<ActivityView>
            ariaLabel={t('MCP_ADMIN.VIEW')}
            value={view}
            onChange={setView}
            options={VIEWS.map((value) => ({ value, label: t(`MCP_ADMIN.VIEW_${value.toUpperCase()}`) }))}
          />
          <Segmented<number>
            ariaLabel={t('MCP_ADMIN.WINDOW')}
            value={days}
            onChange={setDays}
            options={ACTIVITY_WINDOWS.map((value) => ({ value, label: t('COMMON.DAYS_SHORT', { count: value }) }))}
          />
        </div>
      </div>
      <div className="cp-banner cp-banner--warning" role="note" style={{ margin: '0 16px 12px' }}>
        {t('MCP_ADMIN.ACTIVITY_NOTICE')}
      </div>
      {view === 'who' ? <McpWhoView days={days} /> : <McpDetailView days={days} />}
    </section>
  );
}
