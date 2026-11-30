import type { HttpMethod } from '@/types/api';
interface MethodBadgeProps {
    method: HttpMethod | 'TASK' | string;
    /** Etiqueta alternativa: «tarea», «label» — mismo badge, otro texto. */
    label?: string;
    size?: 'sm' | 'md';
    dashed?: boolean;
}
export declare function MethodBadge({ method, label, size, dashed, }: MethodBadgeProps): React.ReactElement;
export {};
