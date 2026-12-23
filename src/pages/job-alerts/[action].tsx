import { Button, Spinner } from '@nextui-org/react';
import { useMutation } from '@tanstack/react-query';
import { GetStaticPaths, GetStaticProps } from 'next';
import NextLink from 'next/link';
import { useRouter } from 'next/router';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import React from 'react';

import { PageHead } from '../../components/seo/PageHead';
import { requestJobAlertConfirm, requestJobAlertUnsubscribe } from '../../services/jobAlerts';
import { getErrorMessage } from '../../utils/getErrorMessage';

interface Props {
  action: 'confirm' | 'unsubscribe';
}

const COPY = {
  confirm: { title: 'Confirm job alerts', done: "You're in. We'll email you when there are new jobs." },
  unsubscribe: { title: 'Stop job alerts', done: "Done. We won't email you new jobs any more." },
};

const JobAlertAction = ({ action }: Props) => {
  const router = useRouter();
  const token = router.query.token?.toString() ?? '';
  const isConfirm = action === 'confirm';
  const [isLinkBroken, setIsLinkBroken] = React.useState(false);

  const { mutate, isError, isIdle, isPending, isSuccess, error } = useMutation({
    mutationFn: isConfirm ? requestJobAlertConfirm : requestJobAlertUnsubscribe,
  });

  // Unsubscribing waits for a click: some email apps open every link to check it.
  React.useEffect(() => {
    if (isConfirm && token) {
      mutate(token);
    }
  }, [isConfirm, mutate, token]);

  // Checked after mount, because the static page can't know the address. router.isReady doesn't work here: without a
  // query it's already true on the first render, which then doesn't match the static page. With one, it's true before
  // the token is filled in.
  React.useEffect(() => {
    setIsLinkBroken(!new URLSearchParams(window.location.search).get('token'));
  }, [token]);

  return (
    <>
      <PageHead
        title={`${COPY[action].title} | Kreatli Marketplace`}
        description="Manage job alert emails from Kreatli Marketplace."
        path={`/job-alerts/${action}`}
        noindex
      />
      <div className="container max-w-screen-sm mx-auto px-6 py-12 text-center" aria-live="polite">
        <h1 className="text-3xl font-semibold mb-4">{COPY[action].title}</h1>
        {isLinkBroken && <p>This link is incomplete. Open it again from the email we sent you.</p>}
        {isError && <p>{getErrorMessage(error)}</p>}
        {isSuccess && <p>{COPY[action].done}</p>}
        {isConfirm && isPending && <Spinner color="secondary" aria-label="Confirming" />}
        {!isConfirm && token && (isIdle || isPending) && (
          <Button color="secondary" isLoading={isPending} onClick={() => mutate(token)}>
            Stop emailing me jobs
          </Button>
        )}
        {(isSuccess || isError || isLinkBroken) && (
          <Button as={NextLink} href="/jobs" color="secondary" variant="flat" className="mt-6">
            See open jobs
          </Button>
        )}
      </div>
    </>
  );
};

export const getStaticPaths: GetStaticPaths = async () => ({
  paths: [{ params: { action: 'confirm' } }, { params: { action: 'unsubscribe' } }],
  fallback: false,
});

export const getStaticProps: GetStaticProps = async ({ locale, params }) => ({
  props: {
    action: params?.action,
    ...(await serverSideTranslations(locale ?? 'en', ['common', 'signIn', 'signUp'])),
  },
});

export default JobAlertAction;
