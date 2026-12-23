import Head from 'next/head';
import { useRouter } from 'next/router';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import React from 'react';

import { ChangePasswordForm } from '../../components/auth/ChangePasswordForm';
import { useSession } from '../../hooks/useSession';

const ResetPassword = () => {
  const router = useRouter();
  const { isSignedIn, isLoading } = useSession();
  const { token = '' } = router.query;

  React.useEffect(() => {
    // While Next.js builds this page for a new link, the token is not in the query yet.
    if (!router.isReady || router.isFallback) {
      return;
    }

    if (!token || (!isLoading && isSignedIn)) {
      router.replace('/');
    }
  }, [isLoading, isSignedIn, router, token]);

  if (isSignedIn) {
    return null;
  }

  const handleSubmit = () => {
    router.push('/');
  };

  return (
    <>
      <Head>
        <title>Reset password | Kreatli Marketplace</title>
        <meta name="description" content="Kreatli Marketplace" />
      </Head>
      <div className="container max-w-screen-xl mx-auto px-6 text-center">
        <div className="flex justify-center">
          <div className="w-96 max-w-full">
            <ChangePasswordForm token={token.toString()} onSuccess={handleSubmit} onError={handleSubmit} />
          </div>
        </div>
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

export default ResetPassword;
