interface ModalProps {
    size?: 'sm' | 'md' | 'lg';
    align?: 'center' | 'top';
    onClose: () => void;
    header: React.ReactNode;
    footer?: React.ReactNode;
    children: React.ReactNode;
    /** El cuerpo ya trae su propio padding (paleta de búsqueda). */
    bare?: boolean;
}
export declare function Modal({ size, align, onClose, header, footer, children, bare, }: ModalProps): React.ReactElement;
export {};
