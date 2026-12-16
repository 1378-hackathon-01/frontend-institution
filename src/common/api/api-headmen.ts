import { IInstitutionHeadmanBrief, IInstitutionHeadmanPostFull } from 'common/models';
import { BaseApiClient } from './base-api-client';

class ApiHeadmen extends BaseApiClient {
  private static instance: ApiHeadmen | null = null;
  static getInstance() {
    this.instance ??= new ApiHeadmen();
    return this.instance;
  }

  private constructor() {
    super();
  }

  async getAll(facultyId: string, groupId: string): Promise<IInstitutionHeadmanBrief[]> {
    const response = await this.sendRequestAuth<IInstitutionHeadmanBrief[]>(
      'get',
      `/institution/faculties/${facultyId}/groups/${groupId}/headmen`
    );

    return response;
  }

  async create(facultyId: string, groupId: string, studentId: string): Promise<IInstitutionHeadmanPostFull> {
    const response = await this.sendRequestAuth<IInstitutionHeadmanPostFull>(
      'post',
      `/institution/faculties/${facultyId}/groups/${groupId}/headmen`,
      { studentId }
    );

    return response;
  }

  async delete(facultyId: string, groupId: string, userId: string): Promise<void> {
    await this.sendRequestAuth('delete', `/institution/faculties/${facultyId}/groups/${groupId}/headmen/${userId}`);
  }
}

export default ApiHeadmen;
