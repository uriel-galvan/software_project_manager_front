import * as React from 'react';

/**
 * CallVolume — from software-manager-front@0.1.0.
 */
export interface CallVolumeProps {
  value: number;
  /** < 1 marca el número como estimado: hubo muestreo. */
  sampleRate?: number;
  bold?: boolean;
}

export declare const CallVolume: React.ComponentType<CallVolumeProps>;
