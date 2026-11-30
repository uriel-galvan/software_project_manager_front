import * as React from 'react';

/**
 * Segmented — from software-manager-front@0.1.0.
 */
export interface SegmentedProps<T extends string | number> {
  options: readonly SegmentedOption<T>[];
  value: T;
  onChange: (value: T) => void;
  ariaLabel: string;
}

export declare const Segmented: React.ComponentType<SegmentedProps>;
