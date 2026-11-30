import type { SnackbarMessage } from '@/types/ui';
interface SnackbarProps {
    message: SnackbarMessage | null;
    onDismiss: () => void;
}
export declare function Snackbar({ message, onDismiss }: SnackbarProps): React.ReactElement | null;
export {};
