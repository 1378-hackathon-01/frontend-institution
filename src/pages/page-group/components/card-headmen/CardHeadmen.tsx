import { useEffect, useState } from 'react';
import { ApiHeadmen } from 'common/api';
import { handleError, handleErrorAuth } from 'common/handlers';
import { IInstitutionHeadmanBrief, IInstitutionHeadmanPostFull, IInstitutionStudentApproveFull } from 'common/models';
import { Box, Button, Flex, Header, Loader, Message, Select } from 'components';

interface IProps {
  facultyId: string;
  groupId: string;
  students: IInstitutionStudentApproveFull[];
}

/** Старосты группы: сотрудник вуза назначает их и выдаёт им логин и пароль */
function CardHeadmen(props: IProps) {
  const { facultyId, groupId } = props;

  const [headmen, setHeadmen] = useState<IInstitutionHeadmanBrief[] | null>(null);
  const [studentId, setStudentId] = useState('');
  const [created, setCreated] = useState<IInstitutionHeadmanPostFull | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    load();
  }, [facultyId, groupId]);

  const load = () =>
    handleError(() =>
      handleErrorAuth(async () => {
        setHeadmen(await ApiHeadmen.getInstance().getAll(facultyId, groupId));
      })
    );

  const candidates = props.students.filter(student => !headmen?.some(headman => headman.studentId === student.id));
  const selected = candidates.some(student => student.id === studentId);

  const handleCreate = async () => {
    if (!selected) {
      return;
    }

    setBusy(true);

    await handleError(() =>
      handleErrorAuth(async () => {
        setCreated(await ApiHeadmen.getInstance().create(facultyId, groupId, studentId));
        setStudentId('');
      })
    );

    setBusy(false);
    load();
  };

  const handleDelete = async (headman: IInstitutionHeadmanBrief) => {
    setBusy(true);
    setCreated(null);

    await handleError(() =>
      handleErrorAuth(async () => {
        await ApiHeadmen.getInstance().delete(facultyId, groupId, headman.id);
      })
    );

    setBusy(false);
    load();
  };

  return (
    <Box padding={20}>
      <Flex
        direction='column'
        gap={20}
      >
        <Header>Старосты</Header>

        <p>
          Староста входит в эту панель по своему логину и паролю и работает только с этой группой: заявки студентов,
          дисциплины и расписание.
        </p>

        {created != null && (
          <Message
            type='success'
            title={`Староста ${created.headman.fullName} назначен`}
          >
            <p>Передайте ему данные для входа. Пароль показывается только сейчас — сохраните его.</p>
            <p>
              Логин: <code>{created.login}</code>
            </p>
            <p>
              Пароль: <code>{created.password}</code>
            </p>
          </Message>
        )}

        {headmen == null && (
          <Loader
            variant='line'
            size='default'
            color='01'
          />
        )}

        {headmen != null && headmen.length === 0 && <Message type='info'>У группы пока нет старосты.</Message>}

        {headmen != null && headmen.length > 0 && (
          <Flex
            direction='column'
            gap={5}
          >
            {headmen.map((x) => (
              <Box
                key={x.id}
                shadow='inside'
                padding={10}
                variant='darker'
              >
                <Flex
                  justifyContent='space-between'
                  alignItems='center'
                  gap={10}
                >
                  <div>
                    <div>{x.fullName}</div>
                    <small>
                      Логин: <code>{x.login}</code>
                    </small>
                  </div>
                  <Button
                    onClick={() => handleDelete(x)}
                    disabled={busy}
                    fontSize={0.9}
                    padding={5}
                  >
                    Снять
                  </Button>
                </Flex>
              </Box>
            ))}
          </Flex>
        )}

        <Flex
          gap={10}
          alignItems='flex-end'
        >
          <Select
            label='Студент группы'
            value={selected ? studentId : ''}
            onChange={setStudentId}
            disabled={busy || !headmen || !candidates.length}
          >
            <option value=''>{candidates.length ? 'Выберите студента' : 'Нет доступных студентов'}</option>
            {candidates.map(student => (
              <option key={student.id} value={student.id}>{student.fullName || student.id}</option>
            ))}
          </Select>
          <Button
            onClick={handleCreate}
            disabled={busy || !headmen || !selected}
          >
            Назначить
          </Button>
        </Flex>
      </Flex>
    </Box>
  );
}

export default CardHeadmen;
