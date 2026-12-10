interface IInstitutionMeFullUser {
  id: string;
  fullName: string;
  /** Staff — сотрудник вуза, Headman — староста своей группы */
  role: 'Staff' | 'Headman';
}

export default IInstitutionMeFullUser;
