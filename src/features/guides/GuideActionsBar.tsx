/** Publicar, descartar, marcar obsoleta, reconfirmar, marcar pendiente y bajar el PDF de una guía, con sus modales. */
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { guidePdfUrl } from '@/api/guides.api';
import { Icon } from '@/components/common/Icon';
import { availableActions, publishBlock, vigenciaActions } from '@/utils/guides';
import { ConfirmGuideModal, type ConfirmKind } from './ConfirmGuideModal';
import { useGuidesIndex } from './GuidesIndexContext';
import { MarkPendingModal } from './MarkPendingModal';
import { PublishModal } from './PublishModal';
import { ReconfirmModal } from './ReconfirmModal';
import type { GuideDetail } from '@/types/api';
import type { SnackbarSeverity } from '@/types/ui';

interface GuideActionsBarProps {
  guide: GuideDetail;
  /** Permiso de escritura (`SERVICE.DOCUMENT`); el hub lo vuelve a exigir. */
  canWrite: boolean;
  /** Ofrecer el PDF (siempre es el de la revisión publicada). */
  showPdf?: boolean;
  /** La guía cambió en el hub: la pantalla la vuelve a leer. */
  onChanged: () => void;
  notify: (text: string, severity: SnackbarSeverity) => void;
}

type OpenModal = 'publish' | 'reconfirm' | 'mark_pending' | ConfirmKind | null;

export function GuideActionsBar({
  guide,
  canWrite,
  showPdf = true,
  onChanged,
  notify,
}: GuideActionsBarProps): React.ReactElement | null {
  const { t } = useTranslation();
  const [modal, setModal] = useState<OpenModal>(null);
  const guidesIndex = useGuidesIndex();

  const actions = availableActions(guide, canWrite);
  actions.pdf = actions.pdf && showPdf;
  const vigencia = vigenciaActions(guide, canWrite);
  const block = publishBlock(guide);
  const showPublish = canWrite && guide.status !== 'obsolete';

  const done = (messageKey: string): void => {
    setModal(null);
    notify(t(messageKey), 'success');
    onChanged();
    // El menú, la lista de servicios y la pantalla «Guías» cuentan con lo que acaba de cambiar.
    guidesIndex.reload();
  };

  if (
    !showPublish &&
    !actions.discard &&
    !actions.obsolete &&
    !actions.pdf &&
    !vigencia.reconfirm &&
    !vigencia.markPending
  ) {
    return null;
  }

  return (
    <>
      <div style={{ display: 'flex', gap: 'var(--cp-sp-3)', flexWrap: 'wrap', alignItems: 'center' }}>
        {showPublish ? (
          <button
            type="button"
            className="cp-btn cp-btn--primary"
            disabled={!actions.publish}
            title={block ? t(`GUIDES.PUBLISH_BLOCK_${block.toUpperCase()}`) : undefined}
            onClick={() => setModal('publish')}
          >
            <Icon name="publish" size={15} />
            {t('GUIDES.PUBLISH')}
          </button>
        ) : null}
        {vigencia.reconfirm ? (
          <button type="button" className="cp-btn cp-btn--primary" onClick={() => setModal('reconfirm')}>
            {t('GUIDES.RECONFIRM')}
          </button>
        ) : null}
        {vigencia.markPending ? (
          <button type="button" className="cp-btn cp-btn--ghost" onClick={() => setModal('mark_pending')}>
            {t('GUIDES.MARK_PENDING')}
          </button>
        ) : null}
        {actions.discard ? (
          <button type="button" className="cp-btn cp-btn--ghost" onClick={() => setModal('discard')}>
            {t('GUIDES.DISCARD')}
          </button>
        ) : null}
        {actions.obsolete ? (
          <button type="button" className="cp-btn cp-btn--ghost" onClick={() => setModal('obsolete')}>
            {t('GUIDES.OBSOLETE')}
          </button>
        ) : null}
        {actions.pdf ? (
          <a className="cp-btn cp-btn--ghost" href={guidePdfUrl(guide.id)} download>
            <Icon name="download" size={15} />
            {t('GUIDES.DOWNLOAD_PDF')}
          </a>
        ) : null}
      </div>

      {showPublish && block && block !== 'obsolete' ? (
        <div style={{ fontSize: 11, color: 'var(--cp-text-secondary)', marginTop: 6 }}>
          {t(`GUIDES.PUBLISH_BLOCK_${block.toUpperCase()}`)}
        </div>
      ) : null}

      {modal === 'publish' ? (
        <PublishModal
          guide={guide}
          onClose={() => setModal(null)}
          onPublished={() => done('GUIDES.PUBLISHED_OK')}
        />
      ) : null}
      {modal === 'reconfirm' ? (
        <ReconfirmModal
          guide={guide}
          onClose={() => setModal(null)}
          onDone={() => done('GUIDES.RECONFIRM_OK')}
        />
      ) : null}
      {modal === 'mark_pending' ? (
        <MarkPendingModal
          guide={guide}
          onClose={() => setModal(null)}
          onDone={() => done('GUIDES.MARK_PENDING_OK')}
        />
      ) : null}
      {modal === 'discard' || modal === 'obsolete' ? (
        <ConfirmGuideModal
          kind={modal}
          guide={guide}
          onClose={() => setModal(null)}
          onDone={() => done(modal === 'obsolete' ? 'GUIDES.OBSOLETE_OK' : 'GUIDES.DISCARD_OK')}
        />
      ) : null}
    </>
  );
}
