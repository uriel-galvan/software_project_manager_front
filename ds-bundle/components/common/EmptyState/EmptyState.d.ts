import * as React from 'react';

/**
 * EmptyState — from software-manager-front@0.1.0.
 */
export interface EmptyStateProps {
  icon?: string;
  title: string;
  body?: string;
  action?: React.ReactNode;
  compact?: boolean;
}

export declare const EmptyState: React.ComponentType<EmptyStateProps>;
