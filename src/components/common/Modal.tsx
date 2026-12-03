import { useEffect, useId, useLayoutEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { Icon } from './Icon';

interface ModalProps {
  size?: 'sm' | 'md' | 'lg';
  align?: 'center' | 'top';
  onClose: () => void;
  header: React.ReactNode;
  ariaLabel?: string;
  initialFocusRef?: React.RefObject<HTMLElement | null>;
  footer?: React.ReactNode;
  children: React.ReactNode;
  /** El cuerpo ya trae su propio padding (paleta de búsqueda). */
  bare?: boolean;
}

export function Modal({
  size = 'md',
  align = 'center',
  onClose,
  header,
  ariaLabel,
  initialFocusRef,
  footer,
  children,
  bare = false,
}: ModalProps): React.ReactElement {
  const { t } = useTranslation();
  const dialog = useRef<HTMLDivElement>(null);
  const headerId = useId();

  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = previous; };
  }, []);

  useLayoutEffect(() => {
    const trigger = document.activeElement;
    (initialFocusRef?.current ?? dialog.current)?.focus();
    return () => {
      if (trigger instanceof HTMLElement && trigger.isConnected) trigger.focus();
    };
  }, [initialFocusRef]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent): void => {
      const activeDialog = dialog.current;
      const dialogs = document.querySelectorAll('.cp-modal[aria-modal="true"]');
      if (!activeDialog || dialogs[dialogs.length - 1] !== activeDialog) return;
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
      }
      if (event.key === 'Tab') containTab(event, activeDialog);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  return (
    <div
      className="cp-modal-backdrop"
      onClick={onClose}
      style={{ alignItems: align === 'top' ? 'flex-start' : 'center' }}
    >
      <div
        ref={dialog}
        className={`cp-modal cp-modal--${size}`}
        role="dialog"
        aria-modal="true"
        aria-label={ariaLabel}
        aria-labelledby={ariaLabel ? undefined : headerId}
        tabIndex={-1}
        onClick={(event) => event.stopPropagation()}
        style={align === 'top' ? { marginTop: 56 } : undefined}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 'var(--cp-sp-3)',
            padding: 'var(--cp-sp-4) var(--cp-sp-5)',
            borderBottom: '1px solid var(--cp-border-subtle)',
          }}
        >
          <div className="cp-modal-heading" id={headerId}>{header}</div>
          <button
            type="button"
            className="cp-btn cp-btn--ghost cp-btn--icon"
            style={{ marginLeft: 'auto' }}
            aria-label={t('COMMON.CLOSE')}
            onClick={onClose}
          >
            <Icon name="close" size={15} />
          </button>
        </div>
        <div className={bare ? undefined : 'cp-modal-body'} style={{ overflowY: 'auto' }}>
          {children}
        </div>
        {footer ? (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 'var(--cp-sp-4)',
              padding: 'var(--cp-sp-4) var(--cp-sp-5)',
              background: 'var(--cp-bg-inset)',
              borderTop: '1px solid var(--cp-border-subtle)',
            }}
          >
            {footer}
          </div>
        ) : null}
      </div>
    </div>
  );
}

function containTab(event: KeyboardEvent, dialog: HTMLElement): void {
  const candidates = dialog.querySelectorAll<HTMLElement>(
    'a[href], button, input, select, textarea, [tabindex], [contenteditable="true"]',
  );
  const tabbable = Array.from(candidates).filter((element) =>
    element.tabIndex >= 0 && !element.matches(':disabled') && element.getClientRects().length > 0
      && getComputedStyle(element).visibility === 'visible');
  const active = document.activeElement;
  const activeIndex = tabbable.findIndex((element) => element === active);
  const last = tabbable.length - 1;
  if (activeIndex < 0 || (event.shiftKey ? activeIndex === 0 : activeIndex === last)) {
    event.preventDefault();
    (tabbable[event.shiftKey ? last : 0] ?? dialog).focus();
  }
}
