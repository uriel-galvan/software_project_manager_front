export interface Crumb {
    label: string;
    isCode?: boolean;
    onClick?: () => void;
}
interface BreadcrumbsProps {
    crumbs: Crumb[];
    activeTab: 'states' | 'system' | null;
    onGoStates: () => void;
    onGoSystem: () => void;
}
export declare function Breadcrumbs(props: BreadcrumbsProps): React.ReactElement;
export {};
