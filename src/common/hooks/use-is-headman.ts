import { useRecoilValue } from 'recoil';
import { atomUser } from 'common/atoms';

/** Текущий пользователь — староста: доступ только к своей группе, без управления структурой вуза */
function useIsHeadman(): boolean {
  const user = useRecoilValue(atomUser);
  return user?.user.role === 'Headman';
}

export default useIsHeadman;
