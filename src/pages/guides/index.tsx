import { Link } from '@nextui-org/react';
import { GetStaticProps } from 'next';
import NextLink from 'next/link';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import React from 'react';

import { SeoIndexHead } from '../../components/seo';
import { SeoSectionIndex } from '../../components/seo/SeoSectionIndex';
import { SeoPage } from '../../content/seo/types';
import { getPublishedPagesByType } from '../../content/seo/utils';

interface Props {
  pages: SeoPage[];
}

const GuidesIndexPage = ({ pages }: Props) => (
  <>
    <SeoIndexHead
      section="guide"
      title="Clipping Guides for Creators and Clippers | Kreatli"
      description="Guides for creators who hire clippers and for clippers looking for paid work: pay rates, permissions, platforms and getting started. From Kreatli Marketplace."
    />
    <SeoSectionIndex
      type="guide"
      pages={pages}
      description={
        <>
          Practical guides for creators hiring clippers and for clippers growing their careers. For editing technique,
          see{' '}
          <Link as={NextLink} href="/blog/clipping-best-practices" color="secondary" underline="hover">
            clipping best practices
          </Link>
          .
        </>
      }
    />
  </>
);

export const getStaticProps: GetStaticProps<Props> = async ({ locale }) => ({
  props: {
    pages: getPublishedPagesByType('guide'),
    ...(await serverSideTranslations(locale ?? 'en', ['common', 'signIn', 'signUp'])),
  },
});

export default GuidesIndexPage;
