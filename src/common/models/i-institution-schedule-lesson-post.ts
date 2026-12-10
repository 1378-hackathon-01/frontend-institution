import { WeekParity } from 'common/const/schedule';

interface IInstitutionScheduleLessonPost {
  subjectId: string;
  dayOfWeek: number;
  startTime: string;
  endTime: string;
  weekParity: WeekParity;
  room?: string | null;
  teacher?: string | null;
}

export default IInstitutionScheduleLessonPost;
