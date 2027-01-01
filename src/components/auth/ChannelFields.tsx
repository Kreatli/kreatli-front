import { Input } from '@nextui-org/react';
import React from 'react';
import { UseFormReturn } from 'react-hook-form';

import { VALIDATION_RULES } from '../../constants/validationRules';
import { isYoutubeUrl } from '../../utils/url';

export interface ChannelFieldValues {
  channelUrl: string;
  name: string;
}

interface Props {
  form: UseFormReturn<ChannelFieldValues>;
  isDisabled?: boolean;
}

/** We read the name from YouTube, but have to ask for it when the channel is anywhere else. */
export const getChannelPayload = ({ channelUrl, name }: ChannelFieldValues) => ({
  channelUrl,
  ...(isYoutubeUrl(channelUrl) ? {} : { name }),
});

/** Any link works: Twitch, Kick, YouTube, a podcast page or the website of a brand or shop. */
export const ChannelFields = ({ form, isDisabled }: Props) => {
  const {
    formState: { errors },
    register,
    watch,
  } = form;
  const channelUrl = watch('channelUrl');
  const isNameNeeded = /\.\w{2}/.test(channelUrl) && !isYoutubeUrl(channelUrl);

  return (
    <>
      <Input
        type="url"
        label="Link to your channel or website"
        size="sm"
        isDisabled={isDisabled}
        placeholder="https://mychannel.com"
        description="Your YouTube, Twitch, Kick or podcast page. No channel? Use your shop or company website"
        isInvalid={!!errors.channelUrl}
        errorMessage={errors.channelUrl?.message}
        {...register('channelUrl', VALIDATION_RULES.URL.REQUIRED)}
      />
      {isNameNeeded && (
        <Input
          label="Your name, channel or brand name"
          size="sm"
          isDisabled={isDisabled}
          isInvalid={!!errors.name}
          errorMessage={errors.name?.message}
          {...register('name', VALIDATION_RULES.SHORT_TEXT)}
        />
      )}
    </>
  );
};
