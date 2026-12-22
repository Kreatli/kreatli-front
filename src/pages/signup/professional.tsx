import Head from 'next/head';
import { useRouter } from 'next/router';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import React from 'react';

import { SignUpProfessional } from '../../components/auth/SignUpProfessional';
import { useSession } from '../../hooks/useSession';
import { consumePostAuthRedirect } from '../../utils/postAuthRedirect';

const Professional = () => {
  const { currentUser, isSignedIn, isLoading } = useSession();
  const router = useRouter();

  const hasRedirected = React.useRef(false);

  React.useLayoutEffect(() => {
    if (!isLoading && isSignedIn && !hasRedirected.current) {
      hasRedirected.current = true;
      router.replace(consumePostAuthRedirect(currentUser?.role, '/jobs'));
    }
  }, [currentUser?.role, isLoading, isSignedIn, router]);

  if (isSignedIn) {
    return null;
  }

  return (
    <>
      <Head>
        <title>Sign up | Kreatli Marketplace</title>
        <meta name="description" content="Kreatli Marketplace" />
      </Head>
      <SignUpProfessional />
    </>
  );
};

export async function getStaticProps({ locale }: { locale: string }) {
  return {
    props: {
      ...(await serverSideTranslations(locale, ['common', 'signIn', 'signUp'])),
    },
  };
}

export default Professional;
