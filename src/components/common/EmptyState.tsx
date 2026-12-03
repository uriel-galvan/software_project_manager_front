import { Icon } from './Icon';

interface EmptyStateProps {
  icon?: string;
  title: string;
  body?: string;
  action?: React.ReactNode;
  compact?: boolean;
  /** Un estado que ocupa toda la pantalla necesita un encabezado semántico. */
  headingLevel?: 1 | 2 | 3;
}

export function EmptyState({
  icon = 'search_off',
  title,
  body,
  action,
  compact = false,
  headingLevel,
}: EmptyStateProps): React.ReactElement {
  const Title = headingLevel === 1 ? 'h1' : headingLevel === 2 ? 'h2' : headingLevel === 3 ? 'h3' : 'div';
  return (
    <div
      style={{
        display: 'grid',
        placeItems: 'center',
        padding: compact ? '26px 16px' : '56px 16px',
        textAlign: 'center',
      }}
    >
      <div style={{ maxWidth: 520 }}>
        <Icon name={icon} size={compact ? 22 : 30} color="var(--cp-text-muted)" />
        <Title style={{ fontSize: 14, fontWeight: 600, margin: 'var(--cp-sp-3) 0 0' }}>
          {title}
        </Title>
        {body ? (
          <p
            style={{
              fontSize: 12,
              color: 'var(--cp-text-secondary)',
              margin: '8px 0 0',
              textWrap: 'pretty',
            }}
          >
            {body}
          </p>
        ) : null}
        {action ? <div style={{ marginTop: 'var(--cp-sp-5)' }}>{action}</div> : null}
      </div>
    </div>
  );
}
