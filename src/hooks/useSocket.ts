import React from 'react';
import io, { Socket } from 'socket.io-client';

import { useSession } from './useSession';

export const useSocket = (path: string) => {
  const [socket, setSocket] = React.useState<Socket | null>(null);

  const { currentUserId } = useSession();

  React.useEffect(() => {
    if (!currentUserId) {
      return;
    }

    const newSocket = io(process.env.API_URL as string, {
      key: currentUserId,
      autoConnect: false,
      path,
      // Read at every connect, so a reconnect uses the current token.
      auth: (sendAuth) => sendAuth({ token: localStorage.getItem('token') }),
      // Only for API versions that don't check the token yet. Remove once the API requires it.
      query: { userId: currentUserId },
    });

    newSocket.connect();
    setSocket(newSocket);

    return () => {
      newSocket.disconnect();
    };
  }, [currentUserId, path]);

  return socket;
};
