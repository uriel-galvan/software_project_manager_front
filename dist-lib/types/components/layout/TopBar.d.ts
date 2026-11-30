import type { Environment } from '@/types/api';
import type { ThemeMode } from '@/types/ui';
interface TopBarProps {
    environment: Environment;
    onEnvironmentChange: (env: Environment) => void;
    hash: string;
    isLinkCopied: boolean;
    onCopyLink: () => void;
    onOpenSearch: () => void;
    theme: ThemeMode;
    onToggleTheme: () => void;
    onGoHome: () => void;
}
export declare function TopBar(props: TopBarProps): React.ReactElement;
export {};
