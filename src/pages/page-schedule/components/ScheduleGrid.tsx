import { useState } from 'react';
import { SCHEDULE_SLOTS, WEEKDAYS, WeekType, formatTime, timeToMinutes } from 'common/const/schedule';
import { IInstitutionScheduleLessonBrief } from 'common/models';

interface IProps {
  lessons: IInstitutionScheduleLessonBrief[];
  weekType: WeekType;
  onSlotClick: (dayOfWeek: number, slotNumber: number) => void;
  onLessonClick: (lesson: IInstitutionScheduleLessonBrief) => void;
  /** Занятие перетащили в другую ячейку */
  onMoveLesson: (lesson: IInstitutionScheduleLessonBrief, dayOfWeek: number, slotNumber: number) => void;
}

/** Занятие проходит на выбранной неделе */
export function isLessonInWeek(lesson: IInstitutionScheduleLessonBrief, weekType: WeekType): boolean {
  return lesson.weekParity === 'Every' || lesson.weekParity === weekType;
}

/** Номер пары, с которой занятие пересекается дольше всего; null — вне сетки пар */
export function getLessonSlot(lesson: IInstitutionScheduleLessonBrief): number | null {
  const start = timeToMinutes(lesson.startTime);
  const end = timeToMinutes(lesson.endTime);

  let best: number | null = null;
  let bestOverlap = 0;

  for (const slot of SCHEDULE_SLOTS) {
    const overlap = Math.min(end, timeToMinutes(slot.end)) - Math.max(start, timeToMinutes(slot.start));

    if (overlap > bestOverlap) {
      best = slot.number;
      bestOverlap = overlap;
    }
  }

  return best;
}

function ScheduleGrid(props: IProps) {
  const { lessons, weekType, onSlotClick, onLessonClick, onMoveLesson } = props;
  const [dragged, setDragged] = useState<IInstitutionScheduleLessonBrief | null>(null);

  const handleDrop = (dayOfWeek: number, slotNumber: number) => {
    if (dragged && (dragged.dayOfWeek !== dayOfWeek || getLessonSlot(dragged) !== slotNumber)) {
      onMoveLesson(dragged, dayOfWeek, slotNumber);
    }

    setDragged(null);
  };

  const weekLessons = lessons.filter((lesson) => isLessonInWeek(lesson, weekType));

  const getLessonsForSlot = (dayOfWeek: number, slotNumber: number) =>
    weekLessons.filter((lesson) => lesson.dayOfWeek === dayOfWeek && getLessonSlot(lesson) === slotNumber);

  return (
    <div className='schedule-grid-p9k2'>
      <table>
        <thead>
          <tr>
            <th className='time-column'>Время</th>
            {WEEKDAYS.map((day) => (
              <th key={day.id}>{day.name}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {SCHEDULE_SLOTS.map((slot) => (
            <tr key={slot.number}>
              <td className='time-column'>
                <div className='time-info'>
                  <div className='slot-number'>{slot.number} пара</div>
                  <div className='slot-time'>
                    {slot.start} - {slot.end}
                  </div>
                </div>
              </td>
              {WEEKDAYS.map((day) => {
                const slotLessons = getLessonsForSlot(day.id, slot.number);
                const hasLessons = slotLessons.length > 0;

                return (
                  <td
                    key={day.id}
                    className={`schedule-cell ${hasLessons ? 'has-lesson' : 'empty'}`}
                    onClick={() => !hasLessons && onSlotClick(day.id, slot.number)}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={() => handleDrop(day.id, slot.number)}
                  >
                    {hasLessons ? (
                      slotLessons.map((lesson) => (
                        <div
                          key={lesson.id}
                          className='lesson-card'
                          draggable
                          onDragStart={() => setDragged(lesson)}
                          onDragEnd={() => setDragged(null)}
                          title={lesson.subjectTitle}
                          onClick={(e) => {
                            e.stopPropagation();
                            onLessonClick(lesson);
                          }}
                        >
                          <div className='lesson-subject'>{lesson.subjectAbbreviation}</div>
                          {(formatTime(lesson.startTime) !== slot.start || formatTime(lesson.endTime) !== slot.end) && (
                            <div className='lesson-teacher'>
                              {formatTime(lesson.startTime)} - {formatTime(lesson.endTime)}
                            </div>
                          )}
                          {lesson.weekParity === 'Every' && <div className='lesson-teacher'>каждую неделю</div>}
                          {lesson.teacher && <div className='lesson-teacher'>{lesson.teacher}</div>}
                          {lesson.room && <div className='lesson-room'>Ауд. {lesson.room}</div>}
                        </div>
                      ))
                    ) : (
                      <div className='empty-slot'>+</div>
                    )}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default ScheduleGrid;
