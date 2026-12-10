import { Select } from 'components';
import { IInstitutionFacultyBrief } from 'common/models';

interface IProps {
  faculties: IInstitutionFacultyBrief[];
  selectedFacultyId: string | null;
  onFacultyChange: (facultyId: string) => void;
}

function FacultySelector(props: IProps) {
  const { faculties, selectedFacultyId, onFacultyChange } = props;

  return (
    <div className='faculty-selector-m2n7'>
      <Select
        label='Выбрать факультет:'
        value={selectedFacultyId || ''}
        onChange={(value) => onFacultyChange(value)}
      >
        <option value=''>-- Выберите факультет --</option>
        {faculties.map((faculty) => (
          <option
            key={faculty.id}
            value={faculty.id}
          >
            {faculty.title === faculty.abbreviation ? faculty.title : `${faculty.title} (${faculty.abbreviation})`}
          </option>
        ))}
      </Select>
    </div>
  );
}

export default FacultySelector;
