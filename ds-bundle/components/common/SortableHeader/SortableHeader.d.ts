import * as React from 'react';

/**
 * SortableHeader — from software-manager-front@0.1.0.
 */
export interface SortableHeaderProps {
label: string; sortKey: string; activeKey: string; direction: "asc" | "desc"; onSort: (key: string) => void; align?: "left" | "right";
}

export declare const SortableHeader: React.ComponentType<SortableHeaderProps>;
