import { WeekParity } from 'common/const/schedule';

interface IInstitutionScheduleLessonBrief {
  id: string;
  subjectId: string;
  subjectTitle: string;
  subjectAbbreviation: string;
  /** День недели по ISO 8601: 1 — понедельник, 7 — воскресенье */
  dayOfWeek: number;
  /** Время в формате «HH:mm:ss» */
  startTime: string;
  endTime: string;
  weekParity: WeekParity;
  room?: string | null;
  teacher?: string | null;
}

export default IInstitutionScheduleLessonBrief;
