export const SCHEDULE_SLOTS = [
  { number: 1, start: '08:00', end: '09:30' },
  { number: 2, start: '09:50', end: '11:20' },
  { number: 3, start: '11:40', end: '13:10' },
  { number: 4, start: '13:40', end: '15:10' },
  { number: 5, start: '15:30', end: '17:00' },
  { number: 6, start: '17:20', end: '18:50' },
] as const;

/** Дни недели по ISO 8601 (1 — понедельник), как в API */
export const WEEKDAYS = [
  { id: 1, name: 'Понедельник', short: 'Пн' },
  { id: 2, name: 'Вторник', short: 'Вт' },
  { id: 3, name: 'Среда', short: 'Ср' },
  { id: 4, name: 'Четверг', short: 'Чт' },
  { id: 5, name: 'Пятница', short: 'Пт' },
  { id: 6, name: 'Суббота', short: 'Сб' },
] as const;

/** Неделя, которую показывает сетка */
export enum WeekType {
  Even = 'Even',
  Odd = 'Odd',
}

/** Чётность занятия в API */
export type WeekParity = 'Every' | 'Odd' | 'Even';

export const WEEK_PARITY_LABELS: Record<WeekParity, string> = {
  Every: 'Каждую неделю',
  Odd: 'По нечётным неделям',
  Even: 'По чётным неделям',
};

/** «HH:mm:ss» или «HH:mm» → «HH:mm» */
export function formatTime(time: string): string {
  return time.slice(0, 5);
}

/** «HH:mm» → минуты от начала суток */
export function timeToMinutes(time: string): number {
  const [hours, minutes] = time.split(':').map(Number);
  return hours * 60 + minutes;
}

/** Минуты от начала суток → «HH:mm» */
export function minutesToTime(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  return `${String(hours).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;
}
