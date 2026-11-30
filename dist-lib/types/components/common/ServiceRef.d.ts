interface ServiceRefProps {
    slug: string;
    name?: string;
    size?: number;
    onClick?: () => void;
    /** Muestra solo el cuadro con la inicial. */
    iconOnly?: boolean;
}
export declare function ServiceRef({ slug, name, size, onClick, iconOnly, }: ServiceRefProps): React.ReactElement;
export {};
