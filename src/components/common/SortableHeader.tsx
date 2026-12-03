import type { SortDirection } from '@/types/ui';

interface SortableHeaderProps<K extends string> {
  label: string;
  sortKey: K;
  activeKey: K;
  direction: SortDirection;
  onSort: (key: K) => void;
  align?: 'left' | 'right';
}

export function SortableHeader<K extends string>({
  label,
  sortKey,
  activeKey,
  direction,
  onSort,
  align = 'left',
}: SortableHeaderProps<K>): React.ReactElement {
  const isActive = activeKey === sortKey;
  return (
    <button
      type="button"
      className="cp-sortable"
      onClick={() => onSort(sortKey)}
      style={{
        font: 'inherit', border: 0, padding: 0, background: 'transparent', width: '100%',
        textAlign: align,
        color: isActive ? 'var(--cp-primary-500)' : 'var(--cp-text-primary)',
      }}
    >
      {label} {isActive ? (direction === 'desc' ? '↓' : '↑') : ''}
    </button>
  );
}
