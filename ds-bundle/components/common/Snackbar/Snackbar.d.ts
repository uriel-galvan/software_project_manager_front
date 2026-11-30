import * as React from 'react';

/**
 * Snackbar — from software-manager-front@0.1.0.
 */
export interface SnackbarProps {
message: { id: number; text: string; severity: "success" | "error" | "warning" } | null; onDismiss: () => void;
}

export declare const Snackbar: React.ComponentType<SnackbarProps>;
