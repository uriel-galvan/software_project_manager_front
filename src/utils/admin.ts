import { ApiError } from '@/api/client';

export function adminErrorMessage(error: unknown, translate: (key: string) => string): string {
  if (!(error instanceof ApiError)) return translate('ERRORS.UNKNOWN');
  if (error.status === 400 && error.message.trim()) return error.message;
  return translate(error.i18nKey);
}
