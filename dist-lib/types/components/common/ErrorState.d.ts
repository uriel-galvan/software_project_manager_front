import type { ApiError } from '@/api/client';
interface ErrorStateProps {
    error: ApiError;
    onRetry?: () => void;
}
export declare function ErrorState({ error, onRetry }: ErrorStateProps): React.ReactElement;
export {};
