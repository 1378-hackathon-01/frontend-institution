import { useState, useEffect } from 'react';
import { Modal, Input, Button, Flex, Select, Message } from 'components';
import { SCHEDULE_SLOTS, WEEKDAYS, WEEK_PARITY_LABELS, WeekParity, WeekType, formatTime } from 'common/const/schedule';
import {
  IInstitutionScheduleLessonBrief,
  IInstitutionScheduleLessonPost,
  IInstitutionSubjectBrief,
} from 'common/models';

interface IProps {
  isOpen: boolean;
  onClose: () => void;
  /** Создаёт занятие или сохраняет изменения существующего; возвращает текст ошибки или null при успехе */
  onSave: (request: IInstitutionScheduleLessonPost, lesson?: IInstitutionScheduleLessonBrief) => Promise<string | null>;
  /** Удаляет занятие; возвращает текст ошибки или null при успехе */
  onDelete: (lesson: IInstitutionScheduleLessonBrief) => Promise<string | null>;
  subjects: IInstitutionSubjectBrief[];
  weekType: WeekType;
  /** Редактируемое занятие; если не задано — создаётся новое */
  lesson?: IInstitutionScheduleLessonBrief | null;
  dayOfWeek?: number;
  slotNumber?: number;
}

function LessonModal(props: IProps) {
  const { isOpen, onClose, onSave, onDelete, subjects, weekType, lesson, dayOfWeek, slotNumber } = props;

  const [subjectId, setSubjectId] = useState('');
  const [day, setDay] = useState('1');
  const [weekParity, setWeekParity] = useState<WeekParity>('Every');
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [teacher, setTeacher] = useState('');
  const [room, setRoom] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    if (lesson) {
      setSubjectId(lesson.subjectId);
      setDay(String(lesson.dayOfWeek));
      setWeekParity(lesson.weekParity);
      setStartTime(formatTime(lesson.startTime));
      setEndTime(formatTime(lesson.endTime));
      setTeacher(lesson.teacher ?? '');
      setRoom(lesson.room ?? '');
    } else {
      const slot = SCHEDULE_SLOTS.find((x) => x.number === slotNumber);

      setSubjectId(subjects[0]?.id ?? '');
      setDay(String(dayOfWeek ?? 1));
      setWeekParity('Every');
      setStartTime(slot?.start ?? '');
      setEndTime(slot?.end ?? '');
      setTeacher('');
      setRoom('');
    }

    setError(null);
    setBusy(false);
  }, [isOpen, lesson, dayOfWeek, slotNumber, subjects]);

  if (!isOpen) {
    return null;
  }

  // Дисциплину могли отвязать от группы после создания занятия — показываем её, чтобы форма не подменила выбор
  const subjectOptions =
    lesson && !subjects.some((x) => x.id === lesson.subjectId)
      ? [{ id: lesson.subjectId, title: lesson.subjectTitle, abbreviation: lesson.subjectAbbreviation }, ...subjects]
      : subjects;

  const runBusy = async (operation: () => Promise<string | null>) => {
    setBusy(true);
    const result = await operation();
    setBusy(false);

    if (result) {
      setError(result);
    } else {
      onClose();
    }
  };

  const handleSave = () => {
    if (!subjectId) {
      setError('Выберите дисциплину');
      return;
    }

    if (!startTime || !endTime || startTime >= endTime) {
      setError('Время начала должно быть раньше времени окончания');
      return;
    }

    runBusy(() =>
      onSave(
        {
          subjectId,
          dayOfWeek: Number(day),
          startTime: `${startTime}:00`,
          endTime: `${endTime}:00`,
          weekParity,
          teacher: teacher.trim() || null,
          room: room.trim() || null,
        },
        lesson ?? undefined
      )
    );
  };

  const handleDelete = () => runBusy(() => onDelete(lesson!));

  const otherWeek: WeekParity = weekType === WeekType.Even ? 'Odd' : 'Even';
  const dayName = WEEKDAYS.find((x) => x.id === dayOfWeek)?.name ?? '';
  const header = lesson ? 'Редактировать занятие' : `Новое занятие: ${dayName}, ${slotNumber} пара`;

  return (
    <Modal
      header={header}
      onClose={onClose}
    >
      <Flex
        direction='column'
        gap={10}
      >
        {subjectOptions.length === 0 ? (
          <Message type='warning'>
            К группе не привязано ни одной дисциплины. Добавьте дисциплины на странице группы.
          </Message>
        ) : (
          <Select
            label='Дисциплина *'
            value={subjectId}
            onChange={setSubjectId}
          >
            {subjectOptions.map((subject) => (
              <option
                key={subject.id}
                value={subject.id}
              >
                {subject.title} ({subject.abbreviation})
              </option>
            ))}
          </Select>
        )}

        {lesson && (
          <Select
            label='День недели'
            value={day}
            onChange={setDay}
          >
            {WEEKDAYS.map((x) => (
              <option
                key={x.id}
                value={x.id}
              >
                {x.name}
              </option>
            ))}
            <option value='7'>Воскресенье</option>
          </Select>
        )}

        <Select
          label='Неделя'
          value={weekParity}
          onChange={(value) => setWeekParity(value as WeekParity)}
        >
          <option value='Every'>{WEEK_PARITY_LABELS.Every}</option>
          <option value={weekType}>{WEEK_PARITY_LABELS[weekType]}</option>
          <option value={otherWeek}>{WEEK_PARITY_LABELS[otherWeek]}</option>
        </Select>

        <Flex gap={10}>
          <Input
            type='time'
            label='Начало *'
            value={startTime}
            onChange={setStartTime}
          />
          <Input
            type='time'
            label='Конец *'
            value={endTime}
            onChange={setEndTime}
          />
        </Flex>

        <Input
          type='text'
          label='Преподаватель'
          value={teacher}
          onChange={setTeacher}
          placeholder='Введите ФИО преподавателя'
        />

        <Input
          type='text'
          label='Аудитория'
          value={room}
          onChange={setRoom}
          placeholder='Введите номер аудитории'
        />

        {error && <Message type='error'>{error}</Message>}

        <Flex
          gap={10}
          justifyContent='flex-end'
        >
          {lesson && (
            <Button
              color='02'
              disabled={busy}
              onClick={handleDelete}
            >
              Удалить
            </Button>
          )}
          <Button onClick={onClose}>Отмена</Button>
          <Button
            disabled={busy || subjectOptions.length === 0}
            onClick={handleSave}
          >
            Сохранить
          </Button>
        </Flex>
      </Flex>
    </Modal>
  );
}

export default LessonModal;
