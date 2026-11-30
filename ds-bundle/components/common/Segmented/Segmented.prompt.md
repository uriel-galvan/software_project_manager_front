Segmented from software-manager-front. Use via `window.RegistryHub.Segmented` (bundle loaded from the root `_ds_bundle.js`).

## Props

```ts
interface SegmentedProps {
  options: readonly SegmentedOption<T>[];
  value: T;
  onChange: (value: T) => void;
  ariaLabel: string;
}
```

## Examples

### Entornos

```jsx
() => {
  const [v, setV] = useState<'dev' | 'staging' | 'prod'>('staging');
  return (
    <Segmented
      ariaLabel="Entorno"
      value={v}
      onChange={setV}
      options={[
        { value: 'dev', label: 'dev' },
        { value: 'staging', label: 'staging' },
        { value: 'prod', label: 'prod' },
      ]}
    />
  );
}
```

### Idioma

```jsx
() => (
  <Segmented
    ariaLabel="Idioma"
    value="es"
    onChange={() => {}}
    options={[
      { value: 'es', label: 'ES' },
      { value: 'en', label: 'EN' },
    ]}
  />
)
```

### Ventana

```jsx
() => (
  <Segmented
    ariaLabel="Ventana de tiempo"
    value={7}
    onChange={() => {}}
    options={[
      { value: 1, label: '24 h' },
      { value: 7, label: '7 d' },
      { value: 30, label: '30 d' },
    ]}
  />
)
```
