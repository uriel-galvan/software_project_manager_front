import * as React from 'react';

/**
 * HealthDot — from software-manager-front@0.1.0.
 */
export interface HealthDotProps {
status: "ok" | "incomplete" | "no_reporting" | "no_data"; label: string; tooltip: string; onClick?: () => void;
}

export declare const HealthDot: React.ComponentType<HealthDotProps>;
