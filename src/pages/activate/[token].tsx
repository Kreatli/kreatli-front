import { Spinner } from '@nextui-org/react';
import { useMutation } from '@tanstack/react-query';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import React from 'react';

import { useNotifications } from '../../hooks/useNotifications';
import { useSession } from '../../hooks/useSession';
import { trackConversion } from '../../lib/analytics';
import { requestUserActivation } from '../../services/auth';
import { getErrorMessage } from '../../utils/getErrorMessage';
import { getPostAuthRedirect } from '../../utils/postAuthRedirect';

const AccountActivation = () => {
  const router = useRouter();
  const { isSignedIn, isLoading } = useSession();
  const pushNotification = useNotifications((state) => state.pushNotification);

  const { mutate } = useMutation({
    mutationFn: requestUserActivation,
    onSuccess: () => {
      trackConversion('account_activated');
      // If they signed up from a page like "Post a clipping job", go back there and prompt sign-in.
      const redirect = getPostAuthRedirect();

      router.push(redirect ? { pathname: redirect, query: { signin: '1' } } : '/');
      pushNotification({
        message: 'Your account has been activated! You can sign in now.',
        color: 'success',
        icon: 'success',
      });
    },
    onError: (error) => {
      router.push('/');
      pushNotification({
        message: getErrorMessage(error),
        color: 'danger',
        icon: 'error',
      });
    },
  });

  // The link works once. A second request fails and would send people to the homepage instead of where they were going.
  const hasRequested = React.useRef(false);

  React.useEffect(() => {
    // While Next.js builds this page for a new link, the token is not in the query yet.
    if (!router.isReady || router.isFallback || hasRequested.current) {
      return;
    }

    const { token } = router.query;

    if (!token || (!isLoading && isSignedIn)) {
      router.replace('/');

      return;
    }

    if (!isLoading) {
      hasRequested.current = true;
      mutate({ token: token.toString() });
    }
  }, [isLoading, isSignedIn, mutate, router]);

  if (isSignedIn) {
    return null;
  }

  return (
    <>
      <Head>
        <title>Activate your account | Kreatli Marketplace</title>
        <meta name="description" content="Kreatli Marketplace" />
      </Head>
      <div className="container max-w-screen-xl mx-auto px-6 text-center">
        <Spinner size="lg" color="secondary" />
      </div>
    </>
  );
};

export const getStaticPaths = async () => {
  return {
    paths: [],
    fallback: true,
  };
};

export async function getStaticProps({ locale }: { locale: string }) {
  return {
    props: {
      ...(await serverSideTranslations(locale, ['common', 'signIn', 'signUp'])),
    },
  };
}

export default AccountActivation;
