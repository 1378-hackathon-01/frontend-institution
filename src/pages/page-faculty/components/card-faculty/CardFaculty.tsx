import { IInstitutionFacultyFull } from 'common/models';
import { Box, Button, Flex } from 'components';
import { ModalDeleteFaculty } from './component';
import { useState } from 'react';
import { useIsHeadman } from 'common/hooks';

interface IProps {
  faculty: IInstitutionFacultyFull;
}

function CardFaculty(props: IProps) {
  const [modalDelete, setModalDelete] = useState<boolean>(false);
  const isHeadman = useIsHeadman();

  return (
    <Box padding={20}>
      {modalDelete && (
        <ModalDeleteFaculty
          faculty={props.faculty}
          onClose={() => setModalDelete(false)}
        />
      )}

      <Flex
        direction='column'
        gap={20}
      >
        <div>
          <b>{props.faculty.abbreviation}</b> — {props.faculty.title}
        </div>

        {!isHeadman && (
          <Flex justifyContent='flex-end'>
            <Button onClick={() => setModalDelete(true)}>Удалить</Button>
          </Flex>
        )}
      </Flex>
    </Box>
  );
}

export default CardFaculty;
