import { useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { useHub } from '@/features/shell/HubContext';
import { useMutation } from '@/hooks/useMutation';
import { adminErrorMessage } from '@/utils/admin';

interface AdminMutation {
  isBusy: boolean;
  run: <T>(action: () => Promise<T>, successText?: string) => Promise<T | null>;
}

export function useAdminMutation(): AdminMutation {
  const { t } = useTranslation();
  const { notify } = useHub();
  const pending = useRef(false);
  const mutation = useMutation((action: () => Promise<void>) => action());

  async function run<T>(action: () => Promise<T>, successText?: string): Promise<T | null> {
    if (pending.current) return null;
    pending.current = true;
    try {
      let result: T | null = null;
      await mutation.run(async () => {
        try {
          result = await action();
          if (successText) notify(successText, 'success');
        } catch (error) {
          notify(adminErrorMessage(error, t), 'error');
        }
      });
      return result;
    } finally {
      pending.current = false;
    }
  }

  return { isBusy: mutation.isRunning, run };
}
