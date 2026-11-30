Skeleton from software-manager-front. Use via `window.RegistryHub.Skeleton` (bundle loaded from the root `_ds_bundle.js`).

## Props

```ts
interface SkeletonProps {
  width?: string | number;
  height?: number;
}
```

## Examples

### Lineas

```jsx
() => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: 10, width: 320 }}>
    <Skeleton />
    <Skeleton width="70%" />
    <Skeleton width="45%" height={16} />
  </div>
)
```

### Tarjeta

```jsx
() => (
  <div className="cp-card" style={{ padding: 16, width: 320, display: 'flex', flexDirection: 'column', gap: 10 }}>
    <Skeleton width={120} height={14} />
    <Skeleton />
    <Skeleton width="80%" />
  </div>
)
```
