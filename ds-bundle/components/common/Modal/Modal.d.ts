import * as React from 'react';

/**
 * Modal — from software-manager-front@0.1.0.
 */
export interface ModalProps {
  size?: "sm" | "md" | "lg";
  align?: "center" | "top";
  onClose: () => void;
  header: React.ReactNode;
  footer?: React.ReactNode;
  children: React.ReactNode;
  /** El cuerpo ya trae su propio padding (paleta de búsqueda). */
  bare?: boolean;
}

export declare const Modal: React.ComponentType<ModalProps>;
