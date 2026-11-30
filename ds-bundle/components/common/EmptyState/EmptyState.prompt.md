EmptyState from software-manager-front. Use via `window.RegistryHub.EmptyState` (bundle loaded from the root `_ds_bundle.js`).

## Props

```ts
interface EmptyStateProps {
  icon?: string;
  title: string;
  body?: string;
  action?: React.ReactNode;
  compact?: boolean;
}
```

## Examples

### SinResultados

```jsx
() => (
  <EmptyState
    title="Ningún servicio coincide"
    body="Prueba con otro nombre o quita los filtros de entorno y salud."
  />
)
```

### ConAccion

```jsx
() => (
  <EmptyState
    icon="hub"
    title="Este entorno aún no reporta"
    body="Cuando un servicio envíe su primer reporte aparecerá aquí."
    action={<button type="button" className="cp-btn cp-btn--primary">Ver guía de instrumentación</button>}
  />
)
```

### Compacto

```jsx
() => (
  <EmptyState compact icon="link_off" title="Sin dependencias registradas" />
)
```
