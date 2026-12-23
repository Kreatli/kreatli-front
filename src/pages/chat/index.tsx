import { Card, CardBody } from '@nextui-org/react';
import Head from 'next/head';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import React from 'react';

import { ChatLayout } from '../../components/chat/ChatLayout';
import { EmptyState } from '../../components/chat/EmptyState';

const Chat = () => {
  return (
    <>
      <Head>
        <title>Messages | Kreatli Marketplace</title>
        <meta name="description" content="Kreatli Marketplace" />
      </Head>
      <Card className="flex-1">
        <CardBody className="p-5">
          <EmptyState
            title="Select a chat to start messaging"
            text="Select an existing conversation or start a new one"
          />
        </CardBody>
      </Card>
    </>
  );
};

Chat.getLayout = (page: any) => <ChatLayout>{page}</ChatLayout>;

export async function getStaticProps({ locale }: { locale: string }) {
  return {
    props: {
      ...(await serverSideTranslations(locale, ['common', 'signIn', 'signUp'])),
    },
  };
}

export default Chat;
