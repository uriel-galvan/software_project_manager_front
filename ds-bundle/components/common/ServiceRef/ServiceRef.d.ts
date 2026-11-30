import * as React from 'react';

/**
 * ServiceRef — from software-manager-front@0.1.0.
 */
export interface ServiceRefProps {
  slug: string;
  name?: string;
  size?: number;
  onClick?: () => void;
  /** Muestra solo el cuadro con la inicial. */
  iconOnly?: boolean;
}

export declare const ServiceRef: React.ComponentType<ServiceRefProps>;
