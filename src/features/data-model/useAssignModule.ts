/** Asignar o quitar el módulo de un modelo: la escritura, su aviso y la recarga de lo que se ve. */
import { useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { assignModelModule } from '@/api/datamodel.api';
import { useMutation } from '@/hooks/useMutation';
import type { ApiError } from '@/api/client';
import { canDocumentService } from '@/utils/permissions';
import { useMe, useNotify } from '@/stores/hubSelectors';

export interface AssignModule {
  /** Quien puede escribir en el servicio (`SERVICE.DOCUMENT`); el hub vuelve a validarlo. */
  canAssign: boolean;
  assign: (label: string, moduleKey: string | null) => Promise<void>;
  isRunningFor: (label: string) => boolean;
  errorFor: (label: string) => ApiError | null;
}

/** `onChanged` recarga los documentos para que la pantalla refleje el cambio sin recargar la página. */
export function useAssignModule(slug: string, onChanged: () => void): AssignModule {
  const { t } = useTranslation();
  const me = useMe();
  const notify = useNotify();
  const [activeLabel, setActiveLabel] = useState<string | null>(null);
  const mutation = useMutation((label: string, moduleKey: string | null) => assignModelModule(slug, label, moduleKey));
  const { run } = mutation;

  const assign = useCallback(
    async (label: string, moduleKey: string | null): Promise<void> => {
      setActiveLabel(label);
      const result = await run(label, moduleKey);
      if (result === null) return;
      notify(
        result.module
          ? t('DATAMODEL.ASSIGN_DONE', { label: result.label, module: result.module.name })
          : t('DATAMODEL.UNASSIGN_DONE', { label: result.label }),
        'success',
      );
      onChanged();
    },
    [run, notify, t, onChanged],
  );

  return {
    canAssign: canDocumentService(me, slug),
    assign,
    isRunningFor: (label) => mutation.isRunning && activeLabel === label,
    errorFor: (label) => (activeLabel === label ? mutation.error : null),
  };
}
