import { Select } from 'components';
import { IInstitutionGroupBrief } from 'common/models';

interface IProps {
  groups: IInstitutionGroupBrief[] | null;
  selectedGroupId: string | null;
  onGroupChange: (groupId: string) => void;
  selectedFacultyId: string | null;
}

function GroupSelector(props: IProps) {
  const { groups, selectedGroupId, onGroupChange, selectedFacultyId } = props;

  const placeholder = !selectedFacultyId
    ? '-- Сначала выберите факультет --'
    : groups == null
      ? 'Загрузка...'
      : groups.length === 0
        ? '-- На факультете нет групп --'
        : '-- Выберите группу --';

  return (
    <div className='group-selector-s7w9'>
      <Select
        label='Выбрать группу:'
        value={selectedGroupId || ''}
        onChange={(value) => onGroupChange(value)}
      >
        <option value=''>{placeholder}</option>
        {(groups ?? []).map((group) => (
          <option
            key={group.id}
            value={group.id}
          >
            {group.title === group.abbreviation ? group.title : `${group.title} (${group.abbreviation})`}
          </option>
        ))}
      </Select>
    </div>
  );
}

export default GroupSelector;
