import { IS_PRO_OPEN } from '../../constants/pro';
import { useSession } from '../../hooks/useSession';

/** Whether to advertise Clipper Pro: to visitors and clippers, never to people who can't buy it or already have it. */
export const useIsProOffered = () => {
  const { currentUser } = useSession();

  if (!IS_PRO_OPEN) {
    return false;
  }

  if (!currentUser) {
    return true;
  }

  // Missing until the API supports Pro.
  const status = currentUser.role === 'professional' ? currentUser.pro?.status : undefined;

  return status === 'none' || status === 'canceled';
};
