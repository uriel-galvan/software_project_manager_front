/**
 * Entry de librería para Claude Design (/design-sync). No lo consume la app:
 * solo reexporta los componentes compartidos y arranca i18n.
 */
import './types/i18n';
import './types/styles/global.css';
import './types/styles/ds-fonts.css';
export { CallVolume } from './types/components/common/CallVolume';
export { EmptyState } from './types/components/common/EmptyState';
export { ErrorState } from './types/components/common/ErrorState';
export { HealthDot } from './types/components/common/HealthDot';
export { Icon } from './types/components/common/Icon';
export { MethodBadge } from './types/components/common/MethodBadge';
export { Modal } from './types/components/common/Modal';
export { Segmented } from './types/components/common/Segmented';
export { ServiceRef } from './types/components/common/ServiceRef';
export { Skeleton, TableSkeleton } from './types/components/common/Skeleton';
export { Snackbar } from './types/components/common/Snackbar';
export { SortableHeader } from './types/components/common/SortableHeader';
export { Breadcrumbs } from './types/components/layout/Breadcrumbs';
export { TopBar } from './types/components/layout/TopBar';
