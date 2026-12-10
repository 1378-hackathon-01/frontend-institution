import { useRecoilValue } from 'recoil';
import * as bi from 'react-bootstrap-icons';
import { Box, Flex, Header, Message } from 'components';
import { RoutingUrls } from 'common/const';
import { atomUser } from 'common/atoms';
import { CardLink } from './components';

function CardMain() {
  const auth = useRecoilValue(atomUser);

  if (auth == null) {
    throw new Error('Invalid state!');
  }

  return (
    <Box padding={20}>
      <Flex
        direction='column'
        gap={20}
      >
        <Header>Добро пожаловать, {auth.user.fullName}</Header>

        <Message
          type='info'
          title='Подсказка'
        >
          <p>
            Вы находитесь в панели управления учебного заведения <b>«{auth.institution.abbreviation}»</b>{' '}
            <i>({auth.institution.title})</i>!
          </p>

          {auth.group ? (
            <p>
              Вы — староста группы <b>{auth.group.abbreviation}</b>. Здесь вы можете одобрять заявки студентов своей
              группы, вести её дисциплины и расписание.
            </p>
          ) : (
            <p>
              Здесь вы можете управлять факультетами, учебными дисциплинами и группами учебного заведения, одобрять или
              отклонять доступ рядовых пользователей к ним, назначать старост групп.
            </p>
          )}
        </Message>

        <Flex
          direction='column'
          gap={5}
        >
          {auth.group ? (
            <CardLink
              icon={<bi.People />}
              href={RoutingUrls.Group.replace(':facultyId', auth.group.facultyId).replace(':groupId', auth.group.id)}
              label={`Моя группа ${auth.group.abbreviation}`}
            />
          ) : (
            <>
              <CardLink
                icon={<bi.Radar />}
                href={RoutingUrls.Faculties}
                label='Факультеты и группы'
              />

              <CardLink
                icon={<bi.Leaf />}
                href={RoutingUrls.Subjects}
                label='Управление учебными дисциплинами'
              />
            </>
          )}

          <CardLink
            icon={<bi.Calendar3 />}
            href={RoutingUrls.Schedule}
            label='Расписание занятий'
          />
        </Flex>

        <CardLink
          icon={<bi.Person />}
          href={RoutingUrls.Profile}
          label='Управление профилем'
        />
      </Flex>
    </Box>
  );
}

export default CardMain;
