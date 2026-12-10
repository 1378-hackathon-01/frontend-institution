import { IInstitutionHeadmanBrief } from '.';

/** Учётные данные нового старосты: пароль приходит только один раз */
interface IInstitutionHeadmanPostFull {
  headman: IInstitutionHeadmanBrief;
  login: string;
  password: string;
}

export default IInstitutionHeadmanPostFull;
