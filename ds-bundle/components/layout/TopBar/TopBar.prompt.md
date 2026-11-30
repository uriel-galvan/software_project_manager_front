TopBar from software-manager-front. Use via `window.RegistryHub.TopBar` (bundle loaded from the root `_ds_bundle.js`).

## Props

```ts
interface TopBarProps {
environment: "dev" | "staging" | "prod"; onEnvironmentChange: (env: "dev" | "staging" | "prod") => void; hash: string; isLinkCopied: boolean; onCopyLink: () => void; onOpenSearch: () => void; theme: "light" | "dark"; onToggleTheme: () => void; onGoHome: () => void;
}
```

## Examples

### Claro

```jsx
() => (
  <div style={{ width: 900 }}>
    <TopBar {...base} environment="staging" theme="light" />
  </div>
)
```

### EnlaceCopiado

```jsx
() => (
  <div style={{ width: 900 }}>
    <TopBar {...base} environment="prod" theme="light" isLinkCopied />
  </div>
)
```
