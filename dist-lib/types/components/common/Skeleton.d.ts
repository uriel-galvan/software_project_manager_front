interface SkeletonProps {
    width?: number | string;
    height?: number;
}
export declare function Skeleton({ width, height }: SkeletonProps): React.ReactElement;
interface TableSkeletonProps {
    rows?: number;
    columns: string;
}
/** Skeleton dentro del contenedor: nunca «sin datos» mientras carga. */
export declare function TableSkeleton({ rows, columns }: TableSkeletonProps): React.ReactElement;
export {};
