import { GetStaticPaths, GetStaticProps } from 'next';
import { useRouter } from 'next/router';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import React from 'react';

import { CreatorProfile } from '../../../components/profile/CreatorProfile';
import { ProfessionalProfile } from '../../../components/profile/ProfessionalProfile';
import { PublicProfessionalProfile } from '../../../components/profile/PublicProfessionalProfile';
import { PageHead } from '../../../components/seo/PageHead';
import { EmptyState } from '../../../components/various/EmptyState';
import { ARE_PROFILES_PUBLIC } from '../../../constants/publicProfiles';
import { breadcrumbSchema } from '../../../content/seo/schema';
import { useProtectedPage } from '../../../hooks/useProtectedPage';
import { useSession } from '../../../hooks/useSession';
import { useUser } from '../../../hooks/useUser';
import { requestPublicProfessional } from '../../../services/public';
import { Common } from '../../../typings/common';
import { Public } from '../../../typings/public';
import { getMetaDescription, getPublicData, PUBLIC_PAGE_REVALIDATE_SECONDS } from '../../../utils/publicPage';

interface Props {
  publicProfessional: Public.Professional | null;
}

const Profile = ({ publicProfessional }: Props) => {
  const router = useRouter();
  const userId = router.query.id as Common.Id;

  const { isSignedIn, isLoading: isSessionLoading } = useSession();
  useProtectedPage(!ARE_PROFILES_PUBLIC);
  const { user, isError: isUserMissing } = useUser(isSignedIn ? userId : undefined, true);

  const name = user?.name ?? publicProfessional?.name ?? 'Profile';
  const path = `/profile/${userId}`;

  // TODO: profile posts at the end of the page

  return (
    <>
      <PageHead
        title={`${name} | Kreatli Marketplace`}
        description={
          publicProfessional ? getMetaDescription(publicProfessional.description ?? '') : 'This profile is for members only.'
        }
        path={path}
        noindex={!publicProfessional}
        jsonLd={breadcrumbSchema([
          { name: 'Clippers and editors', path: '/professionals' },
          { name, path },
        ])}
      />
      {!isSignedIn && publicProfessional && <PublicProfessionalProfile professional={publicProfessional} />}
      {ARE_PROFILES_PUBLIC && !isSignedIn && !isSessionLoading && !publicProfessional && (
        <EmptyState
          title="This profile is for members only"
          text="Sign in to see it, or browse public clipper profiles."
          link={{ href: '/professionals', label: 'Browse clippers' }}
        />
      )}
      {isSignedIn && !user && isUserMissing && (
        <EmptyState
          title="We couldn't open this profile"
          text="The account may have been removed, or the link is wrong."
          link={{ href: '/', label: 'Go to home page' }}
        />
      )}
      {user?.role === 'creator' && <CreatorProfile userId={userId} />}
      {user?.role === 'professional' && <ProfessionalProfile userId={userId} />}
      {user?.role === 'admin' && (
        <div className="max-w-screen-lg mx-auto">
          <pre className="overflow-auto">
            <code>{JSON.stringify(user, null, 2)}</code>
          </pre>
        </div>
      )}
    </>
  );
};

export const getStaticPaths: GetStaticPaths = async () => ({
  paths: [],
  fallback: 'blocking',
});

export const getStaticProps: GetStaticProps<Props> = async ({ locale, params }) => ({
  props: {
    publicProfessional: ARE_PROFILES_PUBLIC
      ? await getPublicData(() => requestPublicProfessional(params?.id as Common.Id))
      : null,
    ...(await serverSideTranslations(locale ?? 'en', ['common', 'signIn', 'signUp'])),
  },
  revalidate: PUBLIC_PAGE_REVALIDATE_SECONDS,
});

export default Profile;
