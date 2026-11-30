ServiceRef from software-manager-front. Use via `window.RegistryHub.ServiceRef` (bundle loaded from the root `_ds_bundle.js`).

## Props

```ts
interface ServiceRefProps {
  slug: string;
  name?: string;
  size?: number;
  onClick?: () => void;
  /** Muestra solo el cuadro con la inicial. */
  iconOnly?: boolean;
}
```

## Examples

### Servicios

```jsx
() => (
  <div style={col}>
    <ServiceRef slug="crm" name="CRM" />
    <ServiceRef slug="billing" name="Billing" />
    <ServiceRef slug="portal" name="Portal clientes" />
    <ServiceRef slug="auth" name="Auth" />
  </div>
)
```

### Clickeable

```jsx
() => <ServiceRef slug="billing" name="Billing" onClick={() => {}} />
```

### SoloIcono

```jsx
() => (
  <div style={row}>
    <ServiceRef slug="crm" iconOnly size={20} />
    <ServiceRef slug="billing" iconOnly size={20} />
    <ServiceRef slug="portal" iconOnly size={20} />
    <ServiceRef slug="auth" iconOnly size={20} />
  </div>
)
```

### Tamano

```jsx
() => <ServiceRef slug="crm" name="CRM" size={28} />
```
