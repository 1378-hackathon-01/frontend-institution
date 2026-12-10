import { IInstitutionMeFullGroup, IInstitutionMeFullInstitution, IInstitutionMeFullUser } from '.';

interface IInstitutionMeFull {
  user: IInstitutionMeFullUser;
  institution: IInstitutionMeFullInstitution;
  /** Группа старосты; у сотрудника вуза не задана */
  group?: IInstitutionMeFullGroup | null;
}

export default IInstitutionMeFull;
