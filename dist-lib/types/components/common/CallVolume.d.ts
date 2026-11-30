interface CallVolumeProps {
    value: number | null;
    /** < 1 marca el número como estimado: hubo muestreo. */
    sampleRate?: number;
    bold?: boolean;
}
/** Compacto en la celda, exacto en el `title`. El «~» avisa de muestreo. */
export declare function CallVolume({ value, sampleRate, bold, }: CallVolumeProps): React.ReactElement;
export {};
