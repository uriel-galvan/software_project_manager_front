import * as React from 'react';

/**
 * MethodBadge — from software-manager-front@0.1.0.
 */
export interface MethodBadgeProps {
method: "GET" | "POST" | "PUT" | "PATCH" | "DELETE" | "HEAD" | "OPTIONS"; /** Etiqueta alternativa: «tarea», «label» — mismo badge, otro texto. */ label?: string; size?: "sm" | "md"; dashed?: boolean;
}

export declare const MethodBadge: React.ComponentType<MethodBadgeProps>;
