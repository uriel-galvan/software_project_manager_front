/** DUMB — «Requiere atención»: solo para HUB.ADMIN. Cada aviso dice qué pasa, a quién y adónde ir. */
import { useTranslation } from 'react-i18next';
import { Icon } from '@/components/common/Icon';
import { namesPreview, type AttentionItem, type AttentionKind } from '@/utils/attention';
import { PERMISSION } from '@/utils/permissions';

const KEYS: Record<AttentionKind, string> = {
  noReporting: 'ATTN_NO_REPORTING',
  hosts: 'ATTN_HOSTS',
  noTeam: 'ATTN_NO_TEAM',
  noData: 'ATTN_NO_DATA',
};

interface HomeAttentionProps {
  items: readonly AttentionItem[];
  env: string;
  onAct: (item: AttentionItem) => void;
}

export function HomeAttention({ items, env, onAct }: HomeAttentionProps): React.ReactElement {
  const { t, i18n } = useTranslation();
  const list = new Intl.ListFormat(i18n.language, { style: 'long', type: 'conjunction' });
  const names = (item: AttentionItem): string => {
    const { shown, more } = namesPreview(item.names);
    return more > 0 ? t('UX.LIST_MORE', { list: shown.join(', '), count: more }) : list.format(shown);
  };
  return (
    <section className="hub-home-card hub-home-attention" aria-labelledby="hub-home-attention">
      <header className="hub-home-card-head">
        <h2 id="hub-home-attention">{t('UX.ATTN_TITLE')}</h2>
        <span className="hub-badge-code">{PERMISSION.HUB_ADMIN}</span>
      </header>
      {items.length === 0 ? (
        <p className="hub-home-attention-empty"><Icon name="check_circle" size={18} color="var(--cp-success)" /> {t('UX.ATTN_NONE')}</p>
      ) : (
        <ul>
          {items.map((item) => {
            const key = KEYS[item.kind];
            return (
              <li key={item.kind}>
                <h3 className={`hub-attn-title hub-attn-title--${item.tone}`}>{t(`UX.${key}`, { count: item.count, env })}</h3>
                <p>{t(`UX.${key}_BODY`, { names: names(item) })}</p>
                <button type="button" className="hub-link-button" onClick={() => onAct(item)}>{t(`UX.${key}_CTA`)}</button>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
