ErrorState from software-manager-front. Use via `window.RegistryHub.ErrorState` (bundle loaded from the root `_ds_bundle.js`).

## Props

```ts
interface ErrorStateProps {
error: { message: string; status: number; i18nKey: string }; onRetry?: () => void;
}
```

## Examples

### SinRespuesta

```jsx
() => (
  <ErrorState error={err('ERRORS.NETWORK', 0)} onRetry={() => {}} />
)
```

### ErrorDeServidor

```jsx
() => (
  <ErrorState error={err('ERRORS.SERVER', 500)} onRetry={() => {}} />
)
```

### SinReintento

```jsx
() => <ErrorState error={err('ERRORS.FORBIDDEN', 403)} />
```
