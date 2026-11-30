Breadcrumbs from software-manager-front. Use via `window.RegistryHub.Breadcrumbs` (bundle loaded from the root `_ds_bundle.js`).

## Props

```ts
interface BreadcrumbsProps {
crumbs: { label: string; isCode?: boolean; onClick?: () => void }[]; activeTab: "states" | "system" | null; onGoStates: () => void; onGoSystem: () => void;
}
```

## Examples

### DetalleDeEndpoint

```jsx
() => (
  <div style={{ width: 640 }}>
    <Breadcrumbs
      crumbs={[
        { label: 'Servicios', onClick: () => {} },
        { label: 'billing', onClick: () => {} },
        { label: 'POST /v1/invoices', isCode: true },
      ]}
      activeTab={null}
      onGoStates={() => {}}
      onGoSystem={() => {}}
    />
  </div>
)
```

### PestanaEstados

```jsx
() => (
  <div style={{ width: 640 }}>
    <Breadcrumbs crumbs={[{ label: 'Servicios' }]} activeTab="states" onGoStates={() => {}} onGoSystem={() => {}} />
  </div>
)
```
