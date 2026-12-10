import { Button, Flex } from 'components';
import { WeekType } from 'common/const/schedule';

interface IProps {
  weekType: WeekType;
  onWeekTypeChange: (weekType: WeekType) => void;
}

function WeekToggle(props: IProps) {
  const { weekType, onWeekTypeChange } = props;

  return (
    <Flex
      gap={10}
      alignItems='center'
      className='week-toggle-k3m5'
    >
      <span>Неделя:</span>
      <Flex gap={5}>
        <Button
          onClick={() => onWeekTypeChange(WeekType.Even)}
          color={weekType === WeekType.Even ? '01' : '01-transparent'}
        >
          Чётная
        </Button>
        <Button
          onClick={() => onWeekTypeChange(WeekType.Odd)}
          color={weekType === WeekType.Odd ? '01' : '01-transparent'}
        >
          Нечётная
        </Button>
      </Flex>
    </Flex>
  );
}

export default WeekToggle;
