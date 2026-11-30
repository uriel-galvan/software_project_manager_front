Snackbar from software-manager-front. Use via `window.RegistryHub.Snackbar` (bundle loaded from the root `_ds_bundle.js`).

## Props

```ts
interface SnackbarProps {
message: { id: number; text: string; severity: "success" | "error" | "warning" } | null; onDismiss: () => void;
}
```

## Examples

### Exito

```jsx
() => (
  <div style={box}>
    <Snackbar message={{ id: 1, severity: 'success', text: 'Enlace copiado al portapapeles' }} onDismiss={() => {}} />
  </div>
)
```

### Advertencia

```jsx
() => (
  <div style={box}>
    <Snackbar message={{ id: 2, severity: 'warning', text: 'Mostrando datos con un retraso de 5 min' }} onDismiss={() => {}} />
  </div>
)
```

### Fallo

```jsx
() => (
  <div style={box}>
    <Snackbar message={{ id: 3, severity: 'error', text: 'No se pudo actualizar el estado de salud' }} onDismiss={() => {}} />
  </div>
)
```
