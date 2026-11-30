TableSkeleton from software-manager-front. Use via `window.RegistryHub.TableSkeleton` (bundle loaded from the root `_ds_bundle.js`).

Skeleton dentro del contenedor: nunca «sin datos» mientras carga.

## Props

```ts
interface TableSkeletonProps {
  rows?: number;
  columns: string;
}
```

## Examples

### CargandoTabla

```jsx
() => (
  <div className="cp-card" style={{ width: 560 }}>
    <TableSkeleton rows={5} columns="2fr 1fr 1fr 1fr 80px" />
  </div>
)
```

### PocasFilas

```jsx
() => (
  <div className="cp-card" style={{ width: 560 }}>
    <TableSkeleton rows={2} columns="2fr 1fr 1fr" />
  </div>
)
```
