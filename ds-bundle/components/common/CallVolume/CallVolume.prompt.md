CallVolume from software-manager-front. Use via `window.RegistryHub.CallVolume` (bundle loaded from the root `_ds_bundle.js`).

Compacto en la celda, exacto en el `title`. El «~» avisa de muestreo.

## Props

```ts
interface CallVolumeProps {
  value: number;
  /** < 1 marca el número como estimado: hubo muestreo. */
  sampleRate?: number;
  bold?: boolean;
}
```

## Examples

### Exacto

```jsx
() => (
  <div style={col}>
    <CallVolume value={842} />
    <CallVolume value={12400} />
    <CallVolume value={3480000} />
  </div>
)
```

### EstimadoPorMuestreo

```jsx
() => (
  <div style={col}>
    <CallVolume value={128000} sampleRate={0.25} />
    <CallVolume value={2300000} sampleRate={0.1} bold />
  </div>
)
```

### Destacado

```jsx
() => <CallVolume value={56700} bold />
```
