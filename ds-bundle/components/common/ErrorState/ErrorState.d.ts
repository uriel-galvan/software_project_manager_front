import * as React from 'react';

/**
 * ErrorState — from software-manager-front@0.1.0.
 */
export interface ErrorStateProps {
error: { message: string; status: number; i18nKey: string }; onRetry?: () => void;
}

export declare const ErrorState: React.ComponentType<ErrorStateProps>;
