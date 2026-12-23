import {
  Button,
  Input,
  ModalBody,
  ModalContent,
  ModalFooter,
  ModalHeader,
  Select,
  SelectItem,
  Tab,
  Tabs,
  Textarea,
} from '@nextui-org/react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'next-i18next';
import { omit } from 'ramda';
import React from 'react';
import { Control, useForm, UseFormRegister } from 'react-hook-form';

import { COUNTRIES } from '../../../constants/countries';
import { VALIDATION_RULES } from '../../../constants/validationRules';
import { useNotifications } from '../../../hooks/useNotifications';
import { requestCurrentUserUpdate } from '../../../services/user';
import { User } from '../../../typings/user';
import { getErrorMessage } from '../../../utils/getErrorMessage';
import { DefaultValues, ProfileValues } from '../../auth/SignUpProfessional/constants';
import { SignUpProfessionalStep3 } from '../../auth/SignUpProfessional/SignUpProfessionalStep3';
import { SignUpProfessionalStep4 } from '../../auth/SignUpProfessional/SignUpProfessionalStep4';
import { SignUpProfessionalStep5 } from '../../auth/SignUpProfessional/SignUpProfessionalStep5';
import { AvatarUploader } from '../../various/AvatarUploader';
import { Icon } from '../../various/Icon';
import { ClipSampleFields, ClipSamplesFormValues, removeEmptySamples } from '../ClipSamples';

interface Props {
  user: User.Professional;
  onCancel: () => void;
  onSuccess: () => void;
}

const FIELDS_PER_TAB = {
  'basic-information': ['name', 'country'],
  'profile-details': ['avatarUrl', 'description', 'portfolioUrl', 'twitterUrl', 'discordUsername', 'instagramUsername'],
  'sample-clips': ['clipSamples'],
  qualifications: ['skills', 'skillLevels'],
  experience: ['experiences'],
  'certifications-and-licenses': ['certificates'],
} as Record<string, string[]>;

export const EditProfessionalProfileForm = ({ user, onCancel, onSuccess }: Props) => {
  const [selectedTab, setSelectedTab] = React.useState('basic-information');

  const { t } = useTranslation(['common']);
  const { pushNotification } = useNotifications();
  const queryClient = useQueryClient();

  const { mutate } = useMutation({
    mutationFn: requestCurrentUserUpdate,
    onSuccess: () => {
      queryClient.refetchQueries({ queryKey: ['user'] });
      onSuccess();
      pushNotification({
        message: 'Your profile has been updated!',
        color: 'success',
        icon: 'checkCircle',
      });
    },
    onError: (error) => {
      pushNotification({
        message: getErrorMessage(error),
        color: 'danger',
        icon: 'error',
      });
    },
  });

  const defaultValues = React.useMemo(
    () =>
      ({
        avatarUrl: user.avatarUrl,
        name: user.name,
        country: user.country,
        certificates: user.certificates,
        clipSamples: user.clipSamples ?? [],
        description: user.description,
        discordUsername: user.discordUsername,
        experiences: user.experiences,
        skills: user.skills,
        skillLevels: user.skillLevels,
        twitterUrl: user.twitterUrl,
        instagramUsername: user.instagramUsername,
        portfolioUrl: user.portfolioUrl,
      } as unknown as ProfileValues),
    [user],
  );

  const {
    control,
    handleSubmit,
    formState: { errors },
    register,
    trigger,
  } = useForm({ mode: 'onTouched', defaultValues });

  const handleTabChange = (key: React.Key) => {
    if (typeof key !== 'string') {
      return;
    }

    const fieldsToValidate = FIELDS_PER_TAB[selectedTab] as (keyof typeof defaultValues)[];

    trigger(fieldsToValidate).then((isValid) => {
      if (isValid) {
        setSelectedTab(key);
      }
    });
  };

  const onSubmit = (data: ProfileValues) => {
    const normalizedData = {
      ...data,
      clipSamples: removeEmptySamples(data.clipSamples),
      experiences: data.experiences.map((experience) => omit(['id'], experience)),
      certificates: data.certificates.map((certificate) => omit(['id'], certificate)),
    };

    mutate(normalizedData);
  };

  return (
    <ModalContent as="form" noValidate onSubmit={handleSubmit(onSubmit)}>
      <ModalHeader>Edit Profile</ModalHeader>
      <ModalBody>
        <Tabs variant="light" className="max-w-full" selectedKey={selectedTab} onSelectionChange={handleTabChange}>
          <Tab key="basic-information" title="Basic Information">
            <h2 className="text-medium font-semibold">Basic Information</h2>
            <p className="text-small text-foreground-500 mb-2">
              Your name and where you are based
            </p>
            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-2 sm:col-span-1">
                <Input label={t('common:email')} isDisabled value={user.email} />
              </div>
              <div className="col-span-2 sm:col-span-1">
                <Input
                  label="Name"
                  placeholder="John Doe"
                  isInvalid={!!errors.name}
                  errorMessage={errors.name?.message}
                  {...register('name', VALIDATION_RULES.SHORT_TEXT)}
                />
              </div>
              <div className="col-span-2 sm:col-span-1">
                <Select
                  label="Country"
                  placeholder="Select country"
                  disallowEmptySelection
                  isInvalid={!!errors.country}
                  errorMessage={errors.country?.message}
                  {...register('country', VALIDATION_RULES.REQUIRED)}
                >
                  {COUNTRIES.map((country) => (
                    <SelectItem key={country.value} value={country.value}>
                      {country.label}
                    </SelectItem>
                  ))}
                </Select>
              </div>
            </div>
          </Tab>
          <Tab key="profile-details" title="Profile Details">
            <h2 className="text-medium font-semibold">Profile Details</h2>
            <p className="text-small text-foreground-500 mb-2">
              Tell creators what you clip, who you have worked with and how fast you deliver.
            </p>
            <div className="grid grid-cols-2 gap-4 items-start">
              <div className="col-span-2 flex gap-4">
                <AvatarUploader
                  status={errors.avatarUrl && 'danger'}
                  name="avatarUrl"
                  control={control}
                  rules={VALIDATION_RULES.REQUIRED}
                />
                <Textarea
                  label="Description"
                  placeholder="What you clip, the channels you've worked with and how fast you deliver"
                  isInvalid={!!errors.description}
                  errorMessage={errors.description?.message}
                  {...register('description', VALIDATION_RULES.DESCRIPTION.MIN_100)}
                />
              </div>
              <div className="col-span-2 sm:col-span-1">
                <Input
                  startContent={<Icon className="text-foreground-500" icon="link" />}
                  endContent={<span className="pointer-events-none text-small text-foreground-500">optional</span>}
                  aria-label="Portfolio Link"
                  placeholder="https://myportfolio.com"
                  labelPlacement="outside"
                  isInvalid={!!errors.portfolioUrl}
                  errorMessage={errors.portfolioUrl?.message}
                  {...register('portfolioUrl', VALIDATION_RULES.URL.OPTIONAL)}
                />
              </div>
              <div className="col-span-2 sm:col-span-1">
                <Input
                  startContent={<Icon className="text-foreground-500" icon="twitter" />}
                  endContent={<span className="pointer-events-none text-small text-foreground-500">optional</span>}
                  aria-label="X (Twitter) link"
                  placeholder="https://x.com/myaccount"
                  labelPlacement="outside"
                  isInvalid={!!errors.twitterUrl}
                  errorMessage={errors.twitterUrl?.message}
                  {...register('twitterUrl', VALIDATION_RULES.TWITTER_ACCOUNT_URL)}
                />
              </div>
              <div className="col-span-2 sm:col-span-1">
                <Input
                  startContent={<Icon className="text-foreground-500" icon="discord" />}
                  endContent={<span className="pointer-events-none text-small text-foreground-500">optional</span>}
                  aria-label="Discord Username"
                  placeholder="username"
                  labelPlacement="outside"
                  isInvalid={!!errors.discordUsername}
                  errorMessage={errors.discordUsername?.message}
                  {...register('discordUsername')}
                />
              </div>
              <div className="col-span-2 sm:col-span-1">
                <Input
                  startContent={<Icon className="text-foreground-500" icon="instagram" />}
                  endContent={<span className="pointer-events-none text-small text-foreground-500">optional</span>}
                  aria-label="Instagram Profile"
                  placeholder="myusername"
                  labelPlacement="outside"
                  isInvalid={!!errors.instagramUsername}
                  errorMessage={errors.instagramUsername?.message}
                  {...register('instagramUsername')}
                />
              </div>
            </div>
          </Tab>
          <Tab key="sample-clips" title="Sample Clips">
            <h2 className="text-medium font-semibold">Sample Clips</h2>
            <p className="text-small text-foreground-500 mb-2">
              Link up to 5 of your best clips. Creators see them on your profile and next to your applications.
            </p>
            <ClipSampleFields control={control as unknown as Control<ClipSamplesFormValues>} errors={errors} />
          </Tab>
          <Tab key="qualifications" title="Qualifications">
            <h2 className="text-medium font-semibold">Qualifications</h2>
            <p className="text-small text-foreground-500 mb-2">
              Provide information about the skills you possess and their level. Be sure to accurately represent your
              qualifications and skill level to build trust with potential clients. You can select up to 3
              qualifications
            </p>
            <SignUpProfessionalStep3
              register={register as unknown as UseFormRegister<DefaultValues>}
              control={control as unknown as Control<DefaultValues>}
              errors={errors}
            />
          </Tab>
          <Tab key="experience" title="Experience">
            <h2 className="text-medium font-semibold">Experience</h2>
            <p className="text-small text-foreground-500 mb-2">
              {/* eslint-disable-next-line max-len */}
              Provide details about your relevant work experience, including past projects and clients you&apos;ve
              worked with. Be sure to highlight your most impressive work to attract potential clients
            </p>
            <SignUpProfessionalStep4 control={control} errors={errors} />
          </Tab>
          <Tab key="certifications-and-licenses" title="Certifications and Licenses">
            <h2 className="text-medium font-semibold">Certifications and Licenses</h2>
            <p className="text-small text-foreground-500 mb-2">
              Provide information about any relevant certifications or licenses you hold. This information helps
              creators understand your level of expertise.
            </p>
            <SignUpProfessionalStep5 control={control} errors={errors} />
          </Tab>
        </Tabs>
      </ModalBody>
      <ModalFooter>
        <Button color="secondary" variant="light" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" color="secondary" variant="flat">
          Update information
        </Button>
      </ModalFooter>
    </ModalContent>
  );
};
