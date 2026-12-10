import { useEffect, useState } from 'react';
import { useRecoilValue } from 'recoil';
import { atomUser } from 'common/atoms';
import { Page, Flex, Box, Header, Message, Loader } from 'components';
import { PageUser, ScrollFiller } from 'shared/components';
import { SCHEDULE_SLOTS, WEEKDAYS, WeekType, formatTime, minutesToTime, timeToMinutes } from 'common/const/schedule';
import { ApiFaculties, ApiGroups, ApiSchedule, ApiSubjects } from 'common/api';
import { ApiError, ApiErrorCode } from 'common/api-lib';
import { handleError, handleErrorAuth } from 'common/handlers';
import {
  IInstitutionFacultyBrief,
  IInstitutionGroupBrief,
  IInstitutionScheduleLessonBrief,
  IInstitutionScheduleLessonPost,
  IInstitutionSubjectBrief,
} from 'common/models';
import { FacultySelector, GroupSelector, WeekToggle, ScheduleGrid, LessonModal } from './components';
import { getLessonSlot, isLessonInWeek } from './components/ScheduleGrid';
import './style.scss';

interface IModalData {
  lesson?: IInstitutionScheduleLessonBrief;
  dayOfWeek?: number;
  slotNumber?: number;
}

function PageSchedule() {
  const [faculties, setFaculties] = useState<IInstitutionFacultyBrief[] | null>(null);
  const [groups, setGroups] = useState<IInstitutionGroupBrief[] | null>(null);
  const [subjects, setSubjects] = useState<IInstitutionSubjectBrief[]>([]);
  const [lessons, setLessons] = useState<IInstitutionScheduleLessonBrief[] | null>(null);

  const [selectedFacultyId, setSelectedFacultyId] = useState<string | null>(null);
  const [selectedGroupId, setSelectedGroupId] = useState<string | null>(null);

  // Старосте сразу открывается его группа (пользователь загружается в PageUser, поэтому через эффект)
  const headmanGroup = useRecoilValue(atomUser)?.group;

  useEffect(() => {
    if (headmanGroup) {
      setSelectedFacultyId(headmanGroup.facultyId);
      setSelectedGroupId(headmanGroup.id);
    }
  }, [headmanGroup?.id]);
  const [weekType, setWeekType] = useState<WeekType>(WeekType.Odd);
  const [modalData, setModalData] = useState<IModalData | null>(null);
  const [moveError, setMoveError] = useState<string | null>(null);

  useEffect(() => {
    handleError(() =>
      handleErrorAuth(async () => {
        setFaculties(await ApiFaculties.getInstance().getAll());
      })
    );
  }, []);

  useEffect(() => {
    setGroups(null);

    if (!selectedFacultyId) {
      return;
    }

    handleError(() =>
      handleErrorAuth(async () => {
        setGroups(await ApiGroups.getInstance().getAll(selectedFacultyId));
      })
    );
  }, [selectedFacultyId]);

  useEffect(() => {
    setLessons(null);
    setSubjects([]);
    setMoveError(null);

    if (!selectedFacultyId || !selectedGroupId) {
      return;
    }

    loadGroupData(selectedFacultyId, selectedGroupId);
  }, [selectedFacultyId, selectedGroupId]);

  const loadGroupData = (facultyId: string, groupId: string) =>
    handleError(() =>
      handleErrorAuth(async () => {
        const [groupSubjects, groupLessons] = await Promise.all([
          ApiSubjects.getInstance().getGroupAll(facultyId, groupId),
          ApiSchedule.getInstance().getAll(facultyId, groupId),
        ]);

        setSubjects(groupSubjects);
        setLessons(groupLessons);
      })
    );

  const reloadLessons = () =>
    handleError(() =>
      handleErrorAuth(async () => {
        setLessons(await ApiSchedule.getInstance().getAll(selectedFacultyId!, selectedGroupId!));
      })
    );

  const handleFacultyChange = (facultyId: string) => {
    setSelectedFacultyId(facultyId || null);
    setSelectedGroupId(null);
  };

  /** Ошибки, которые можно показать пользователю, превращаются в текст; остальные — страница ошибки */
  const runLessonOperation = async (operation: () => Promise<void>): Promise<string | null> => {
    try {
      await handleErrorAuth(operation);
      return null;
    } catch (e) {
      if (e instanceof ApiError && e.code === ApiErrorCode.Conflict) {
        return 'Занятие пересекается по времени с другим занятием группы.';
      }

      if (e instanceof ApiError && e.code === ApiErrorCode.BadRequest) {
        return 'Проверьте данные: время начала должно быть раньше окончания, дисциплина — привязана к группе.';
      }

      if (e instanceof ApiError && e.code === ApiErrorCode.NotFound) {
        await reloadLessons();
        return 'Занятие или дисциплина не найдены — возможно, их уже удалили.';
      }

      return handleError(() => Promise.reject(e));
    }
  };

  const handleSave = (request: IInstitutionScheduleLessonPost, lesson?: IInstitutionScheduleLessonBrief) =>
    runLessonOperation(async () => {
      if (lesson) {
        await ApiSchedule.getInstance().update(selectedFacultyId!, selectedGroupId!, lesson.id, request);
      } else {
        await ApiSchedule.getInstance().create(selectedFacultyId!, selectedGroupId!, request);
      }

      await reloadLessons();
    });

  /** Перенос перетаскиванием: начало — в начало пары, длительность сохраняется */
  const handleMove = async (lesson: IInstitutionScheduleLessonBrief, dayOfWeek: number, slotNumber: number) => {
    const slot = SCHEDULE_SLOTS.find((x) => x.number === slotNumber)!;
    const start = timeToMinutes(slot.start);
    const duration = timeToMinutes(lesson.endTime) - timeToMinutes(lesson.startTime);

    setMoveError(
      await handleSave(
        {
          subjectId: lesson.subjectId,
          dayOfWeek,
          startTime: `${slot.start}:00`,
          endTime: `${minutesToTime(start + duration)}:00`,
          weekParity: lesson.weekParity,
          room: lesson.room,
          teacher: lesson.teacher,
        },
        lesson
      )
    );
  };

  const handleDelete = (lesson: IInstitutionScheduleLessonBrief) =>
    runLessonOperation(async () => {
      await ApiSchedule.getInstance().delete(selectedFacultyId!, selectedGroupId!, lesson.id);
      await reloadLessons();
    });

  const offGridLessons = (lessons ?? []).filter(
    (lesson) => isLessonInWeek(lesson, weekType) && (getLessonSlot(lesson) == null || lesson.dayOfWeek === 7)
  );

  return (
    <Page title='Редактор расписаний'>
      <PageUser>
        <Flex
          direction='column'
          gap={20}
        >
          <Box
            padding={20}
            className='schedule-header-x5j8'
          >
            <Flex
              direction='column'
              gap={20}
            >
              <Header
                element='h1'
                size='bigger'
              >
                Редактор расписаний
              </Header>

              {faculties == null ? (
                <Loader
                  variant='line'
                  size='default'
                  color='01'
                />
              ) : faculties.length === 0 ? (
                <Message type='info'>Сначала создайте факультет и группы в разделе «Факультеты».</Message>
              ) : (
                <>
                  <FacultySelector
                    faculties={faculties}
                    selectedFacultyId={selectedFacultyId}
                    onFacultyChange={handleFacultyChange}
                  />

                  <GroupSelector
                    groups={selectedFacultyId ? groups : []}
                    selectedGroupId={selectedGroupId}
                    onGroupChange={(groupId) => setSelectedGroupId(groupId || null)}
                    selectedFacultyId={selectedFacultyId}
                  />
                </>
              )}
            </Flex>
          </Box>

          {selectedGroupId && (
            <Box padding={20}>
              <Flex
                direction='column'
                gap={20}
              >
                <WeekToggle
                  weekType={weekType}
                  onWeekTypeChange={setWeekType}
                />

                {lessons == null ? (
                  <Loader
                    variant='line'
                    size='default'
                    color='01'
                  />
                ) : (
                  <>
                    {subjects.length === 0 && (
                      <Message type='warning'>
                        К группе не привязано ни одной дисциплины — добавьте их на странице группы, иначе занятия не
                        создать.
                      </Message>
                    )}

                    {moveError && (
                      <Message
                        type='error'
                        title='Не удалось перенести занятие'
                      >
                        {moveError}
                      </Message>
                    )}

                    <ScheduleGrid
                      lessons={lessons}
                      weekType={weekType}
                      onSlotClick={(dayOfWeek, slotNumber) => setModalData({ dayOfWeek, slotNumber })}
                      onLessonClick={(lesson) => setModalData({ lesson })}
                      onMoveLesson={handleMove}
                    />

                    {offGridLessons.length > 0 && (
                      <Message
                        type='info'
                        title='Занятия вне сетки пар'
                      >
                        {offGridLessons.map((lesson) => (
                          <div key={lesson.id}>
                            <span
                              className='off-grid-lesson'
                              onClick={() => setModalData({ lesson })}
                            >
                              {WEEKDAYS.find((x) => x.id === lesson.dayOfWeek)?.short ?? 'Вс'},{' '}
                              {formatTime(lesson.startTime)} - {formatTime(lesson.endTime)}: {lesson.subjectTitle}
                            </span>
                          </div>
                        ))}
                      </Message>
                    )}
                  </>
                )}
              </Flex>
            </Box>
          )}

          <LessonModal
            isOpen={modalData != null}
            onClose={() => setModalData(null)}
            onSave={handleSave}
            onDelete={handleDelete}
            subjects={subjects}
            weekType={weekType}
            lesson={modalData?.lesson}
            dayOfWeek={modalData?.dayOfWeek}
            slotNumber={modalData?.slotNumber}
          />

          <ScrollFiller />
        </Flex>
      </PageUser>
    </Page>
  );
}

export default PageSchedule;
