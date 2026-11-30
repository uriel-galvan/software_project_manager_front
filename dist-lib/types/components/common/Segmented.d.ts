export interface SegmentedOption<T extends string | number> {
    value: T;
    label: string;
}
interface SegmentedProps<T extends string | number> {
    options: readonly SegmentedOption<T>[];
    value: T;
    onChange: (value: T) => void;
    ariaLabel: string;
}
export declare function Segmented<T extends string | number>({ options, value, onChange, ariaLabel, }: SegmentedProps<T>): React.ReactElement;
export {};
