import * as React from 'react';

/**
 * Breadcrumbs — from software-manager-front@0.1.0.
 */
export interface BreadcrumbsProps {
crumbs: { label: string; isCode?: boolean; onClick?: () => void }[]; activeTab: "states" | "system" | null; onGoStates: () => void; onGoSystem: () => void;
}

export declare const Breadcrumbs: React.ComponentType<BreadcrumbsProps>;
