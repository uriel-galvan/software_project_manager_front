HealthDot from software-manager-front. Use via `window.RegistryHub.HealthDot` (bundle loaded from the root `_ds_bundle.js`).

## Props

```ts
interface HealthDotProps {
status: "ok" | "incomplete" | "no_reporting" | "no_data"; label: string; tooltip: string; onClick?: () => void;
}
```

## Examples

### Estados

```jsx
() => (
  <div style={col}>
    <HealthDot status="ok" label="Reportando" tooltip="Último reporte hace 2 min" />
    <HealthDot status="incomplete" label="Incompleto" tooltip="Faltan 3 endpoints por instrumentar" />
    <HealthDot status="no_reporting" label="Sin reportar" tooltip="Sin reportes en las últimas 24 h" />
    <HealthDot status="no_data" label="Sin datos" tooltip="Aún no hay tráfico registrado" />
  </div>
)
```

### Clickeable

```jsx
() => (
  <HealthDot status="ok" label="Reportando" tooltip="Ver detalle de salud" onClick={() => {}} />
)
```
