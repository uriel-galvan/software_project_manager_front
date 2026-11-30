Modal from software-manager-front. Use via `window.RegistryHub.Modal` (bundle loaded from the root `_ds_bundle.js`).

## Props

```ts
interface ModalProps {
  size?: "sm" | "md" | "lg";
  align?: "center" | "top";
  onClose: () => void;
  header: React.ReactNode;
  footer?: React.ReactNode;
  children: React.ReactNode;
  /** El cuerpo ya trae su propio padding (paleta de búsqueda). */
  bare?: boolean;
}
```

## Examples

### Confirmacion

```jsx
() => (
  <Modal
    size="sm"
    onClose={() => {}}
    header={title('Marcar endpoint como obsoleto')}
    footer={
      <>
        <button type="button" className="cp-btn cp-btn--ghost" style={{ marginLeft: 'auto' }}>
          Cancelar
        </button>
        <button type="button" className="cp-btn cp-btn--primary">
          Confirmar
        </button>
      </>
    }
  >
    <p>
      El endpoint <span className="cp-code">POST /v1/invoices</span> dejará de aparecer en las búsquedas del hub.
    </p>
  </Modal>
)
```

### Detalle

```jsx
() => (
  <Modal size="md" onClose={() => {}} header={title('Consumidores de billing')}>
    <p>Tres servicios llamaron a este endpoint en los últimos 7 días: CRM, Portal clientes y Auth.</p>
  </Modal>
)
```
