import * as React from 'react';

/**
 * TopBar — from software-manager-front@0.1.0.
 */
export interface TopBarProps {
environment: "dev" | "staging" | "prod"; onEnvironmentChange: (env: "dev" | "staging" | "prod") => void; hash: string; isLinkCopied: boolean; onCopyLink: () => void; onOpenSearch: () => void; theme: "light" | "dark"; onToggleTheme: () => void; onGoHome: () => void;
}

export declare const TopBar: React.ComponentType<TopBarProps>;
