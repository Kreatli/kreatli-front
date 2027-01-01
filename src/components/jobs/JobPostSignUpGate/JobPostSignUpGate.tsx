import { Button, Card, CardBody, Chip, Link } from '@nextui-org/react';
import { useRouter } from 'next/router';
import React from 'react';

import { SignInModal } from '../../auth/SignInModal';
import { SignUpCreatorOptions } from '../../auth/SignUpCreator/SignUpCreatorOptions';
import { TextLinear } from '../../home/TextLinear';

/**
 * Shown on /jobs/create to signed-out visitors (they arrive from "Post a clipping job" buttons across
 * the site). Lets them sign up or sign in in place instead of being bounced to the homepage.
 */
export const JobPostSignUpGate = () => {
  const router = useRouter();
  const [isSignInOpen, setIsSignInOpen] = React.useState(false);
  const [isEmailSent, setIsEmailSent] = React.useState(false);

  // The activation page sends people back here with ?signin=1 so they can sign in straight away.
  React.useEffect(() => {
    if (router.isReady && router.query.signin) {
      setIsSignInOpen(true);
    }
  }, [router.isReady, router.query.signin]);

  return (
    <div className="container max-w-screen-sm mx-auto px-6 py-8">
      <div className="text-center mb-8">
        <Chip variant="flat" color="secondary" classNames={{ content: 'font-semibold' }}>
          For creators and brands
        </Chip>
        <h1 className="text-4xl font-semibold mt-4 mb-3">
          Post your <TextLinear>video job</TextLinear>
        </h1>
        <p className="text-lg text-foreground-500">
          Hire someone for clips, video editing or AI video. It&apos;s free to post, and people who want the job apply.
        </p>
      </div>

      <Card shadow="sm">
        <CardBody className="p-6 gap-6">
          {isEmailSent ? (
            <div className="text-center flex flex-col gap-3 py-4">
              <h2 className="text-2xl font-semibold">Check your inbox</h2>
              <p className="text-foreground-500">
                We sent you a link to confirm your email. Open it in this browser, sign in, and you&apos;ll come
                straight back here to post your job.
              </p>
              <div>
                <Button color="secondary" variant="flat" onClick={() => setIsSignInOpen(true)}>
                  I&apos;ve confirmed my email, sign in
                </Button>
              </div>
            </div>
          ) : (
            <>
              <p className="text-sm text-foreground-500">
                With Google or YouTube you can post straight away. With email, confirm the link we send you first.
              </p>
              <SignUpCreatorOptions onSignedIn={() => undefined} onEmailSent={() => setIsEmailSent(true)} />
            </>
          )}
        </CardBody>
      </Card>

      <p className="text-center mt-6 text-foreground-500">
        Already have an account?{' '}
        <Link as="button" type="button" color="secondary" onClick={() => setIsSignInOpen(true)}>
          Sign in
        </Link>
      </p>

      <SignInModal isOpen={isSignInOpen} onClose={() => setIsSignInOpen(false)} />
    </div>
  );
};
