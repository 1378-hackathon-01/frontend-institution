import { IInstitutionScheduleLessonBrief, IInstitutionScheduleLessonPost } from 'common/models';
import { BaseApiClient } from './base-api-client';

class ApiSchedule extends BaseApiClient {
  private static instance: ApiSchedule | null = null;
  static getInstance() {
    this.instance ??= new ApiSchedule();
    return this.instance;
  }

  private constructor() {
    super();
  }

  async getAll(facultyId: string, groupId: string): Promise<IInstitutionScheduleLessonBrief[]> {
    const response = await this.sendRequestAuth<IInstitutionScheduleLessonBrief[]>(
      'get',
      `/institution/faculties/${facultyId}/groups/${groupId}/schedule`
    );

    return response;
  }

  async create(
    facultyId: string,
    groupId: string,
    request: IInstitutionScheduleLessonPost
  ): Promise<IInstitutionScheduleLessonBrief> {
    const response = await this.sendRequestAuth<IInstitutionScheduleLessonBrief>(
      'post',
      `/institution/faculties/${facultyId}/groups/${groupId}/schedule`,
      request
    );

    return response;
  }

  async update(
    facultyId: string,
    groupId: string,
    lessonId: string,
    request: IInstitutionScheduleLessonPost
  ): Promise<IInstitutionScheduleLessonBrief> {
    const response = await this.sendRequestAuth<IInstitutionScheduleLessonBrief>(
      'put',
      `/institution/faculties/${facultyId}/groups/${groupId}/schedule/${lessonId}`,
      request
    );

    return response;
  }

  async delete(facultyId: string, groupId: string, lessonId: string): Promise<void> {
    await this.sendRequestAuth('delete', `/institution/faculties/${facultyId}/groups/${groupId}/schedule/${lessonId}`);
  }
}

export default ApiSchedule;
