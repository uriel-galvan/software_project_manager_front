import type { SortDirection } from '@/types/ui';
interface SortableHeaderProps<K extends string> {
    label: string;
    sortKey: K;
    activeKey: K;
    direction: SortDirection;
    onSort: (key: K) => void;
    align?: 'left' | 'right';
}
export declare function SortableHeader<K extends string>({ label, sortKey, activeKey, direction, onSort, align, }: SortableHeaderProps<K>): React.ReactElement;
export {};
