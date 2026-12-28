/** DUMB — la lista de personas: cada una es un botón que la abre en el panel de la derecha. */
import { useTranslation } from 'react-i18next';
import { formatDate } from '@/utils/format';
import type { HubPerson } from '@/types/access';

interface PeopleListProps {
  people: readonly HubPerson[];
  selectedId: number | null;
  onSelect: (person: HubPerson) => void;
}

export function PeopleList({ people, selectedId, onSelect }: PeopleListProps): React.ReactElement {
  const { t } = useTranslation();
  return (
    <ul className="hub-people-list">
      {people.map((person) => {
        const when = person.status === 'pending' ? person.kcu_created_at : person.kcu_decided_at;
        const isSelected = person.kcu_index === selectedId;
        return (
          <li key={person.kcu_index}>
            <button type="button" className={`hub-person${isSelected ? ' hub-person--on' : ''}`} aria-pressed={isSelected} onClick={() => onSelect(person)}>
              <span className="hub-person-main">
                <strong className="cp-ellipsis">{person.name && person.name !== person.email ? person.name : person.email}</strong>
                <span className="hub-muted cp-ellipsis">{person.email}</span>
                <span className="hub-muted">
                  {person.status === 'pending'
                    ? t('UX.PPL_ASKED', { date: formatDate(person.kcu_created_at) })
                    : when
                      ? t(`UX.PPL_DECIDED_${person.status.toUpperCase()}`, { date: formatDate(when) })
                      : t(`ACCESS.STATUS.${person.status}`)}
                </span>
              </span>
              <span className="hub-person-side">
                {person.is_admin || person.is_env_admin ? <span className="cp-tag">{t('ACCESS.ADMIN_TAG')}</span> : null}
                <span className={`hub-person-state hub-person-state--${person.status}`}>
                  {isSelected && person.status === 'pending' ? t('UX.PPL_REVIEWING') : t(person.status === 'pending' ? 'UX.PPL_REVIEW' : `ACCESS.STATUS.${person.status}`)}
                </span>
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
