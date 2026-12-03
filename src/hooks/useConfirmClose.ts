import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';

export function useConfirmClose(onClose: () => void, isDirty: boolean): () => void {
  const { t } = useTranslation();
  return useCallback(() => { if (!isDirty || window.confirm(t('UX.DISCARD_CHANGES'))) onClose(); }, [onClose, isDirty, t]);
}
