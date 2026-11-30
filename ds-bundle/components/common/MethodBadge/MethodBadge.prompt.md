MethodBadge from software-manager-front. Use via `window.RegistryHub.MethodBadge` (bundle loaded from the root `_ds_bundle.js`).

## Props

```ts
interface MethodBadgeProps {
method: "GET" | "POST" | "PUT" | "PATCH" | "DELETE" | "HEAD" | "OPTIONS"; /** Etiqueta alternativa: «tarea», «label» — mismo badge, otro texto. */ label?: string; size?: "sm" | "md"; dashed?: boolean;
}
```

## Examples

### Verbos

```jsx
() => (
  <div style={row}>
    {['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'HEAD', 'OPTIONS'].map((m) => (
      <MethodBadge key={m} method={m} />
    ))}
  </div>
)
```

### Tamanos

```jsx
() => (
  <div style={row}>
    <MethodBadge method="GET" size="sm" />
    <MethodBadge method="GET" size="md" />
    <MethodBadge method="POST" size="md" />
  </div>
)
```

### TareaDeclarada

```jsx
() => (
  <div style={row}>
    <MethodBadge method="TASK" label="tarea" dashed />
    <MethodBadge method="GET" dashed />
  </div>
)
```
