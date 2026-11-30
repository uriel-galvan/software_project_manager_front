import type { HealthStatus } from '@/types/ui';
interface HealthDotProps {
    status: HealthStatus;
    label: string;
    tooltip: string;
    onClick?: () => void;
}
export declare function HealthDot({ status, label, tooltip, onClick, }: HealthDotProps): React.ReactElement;
export {};
