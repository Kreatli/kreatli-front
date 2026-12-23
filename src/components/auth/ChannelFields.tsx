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

/** Any channel works: Twitch, Kick, YouTube or a podcast page. */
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
        label="Link to your channel"
        size="sm"
        isDisabled={isDisabled}
        placeholder="https://twitch.tv/mychannel"
        description="YouTube, Twitch, Kick, a podcast page or anywhere else you publish"
        isInvalid={!!errors.channelUrl}
        errorMessage={errors.channelUrl?.message}
        {...register('channelUrl', VALIDATION_RULES.URL.REQUIRED)}
      />
      {isNameNeeded && (
        <Input
          label="Your name or channel name"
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
