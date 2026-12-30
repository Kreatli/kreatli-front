import React from 'react';

import { ProOffer } from '../../pro/ProOffer';
import { CreatePost } from '../CreatePost';
import { Posts } from '../Posts';
import { SideMenu } from '../SideMenu';

export const Feed = () => {
  return (
    <div className="container max-w-screen-lg mx-auto px-6 flex flex-col gap-8 md:grid md:grid-cols-[2fr_1fr] md:items-start">
      <CreatePost />
      {/* The side menu sticks to the top on phones, so there the offer has to sit outside it. */}
      <ProOffer placement="feed" className="md:hidden" />
      <SideMenu />
      {/* TODO: lazy render for posts */}
      <Posts />
    </div>
  );
};
