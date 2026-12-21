import { GetStaticProps } from 'next';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import React from 'react';

import { ProfessionalListing } from '../components/professionals/ProfessionalListing';
import { PageHead } from '../components/seo/PageHead';
import { ARE_PROFILES_PUBLIC } from '../constants/publicProfiles';
import { breadcrumbSchema } from '../content/seo/schema';
import { useProtectedPage } from '../hooks/useProtectedPage';
import { requestPublicProfessionals } from '../services/public';
import { Public } from '../typings/public';
import { getPublicData, PUBLIC_PAGE_REVALIDATE_SECONDS } from '../utils/publicPage';

const PATH = '/professionals';

interface Props {
  initialProfessionals: Public.Professionals | null;
}

const Professionals = ({ initialProfessionals }: Props) => {
  const { isSignedIn } = useProtectedPage(!ARE_PROFILES_PUBLIC);

  return (
    <>
      <PageHead
        title="Browse Clippers and Video Editors | Kreatli Marketplace"
        description="Browse clippers, video editors and other freelancers who work with creators. Filter by skill, level and location, then sign up free to message them."
        path={PATH}
        noindex={!initialProfessionals?.professionalsCount}
        jsonLd={breadcrumbSchema([{ name: 'Clippers and editors', path: PATH }])}
      />
      <div className="container max-w-screen-xl mx-auto px-6">
        {(isSignedIn || ARE_PROFILES_PUBLIC) && <ProfessionalListing initialProfessionals={initialProfessionals} />}
      </div>
    </>
  );
};

export const getStaticProps: GetStaticProps<Props> = async ({ locale }) => ({
  props: {
    initialProfessionals: ARE_PROFILES_PUBLIC ? await getPublicData(requestPublicProfessionals) : null,
    ...(await serverSideTranslations(locale ?? 'en', ['common', 'signIn', 'signUp'])),
  },
  revalidate: PUBLIC_PAGE_REVALIDATE_SECONDS,
});

export default Professionals;
