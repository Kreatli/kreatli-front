import { nanoid } from 'nanoid';

import { File } from '../../../typings/file';
import { Skill, SkillLevel } from '../../../typings/skill';
import { User } from '../../../typings/user';

export const DEFAULT_EXPERIENCE = {
  id: nanoid(),
  imageUrl: '',
  companyName: '',
  companyUrl: '',
  description: '',
};

export const DEFAULT_CERTIFICATE = {
  id: nanoid(),
  name: '',
  file: null as File.Type | null,
  share: false,
};

/** What signing up asks for. Everything else is filled in before the first application. */
export const DEFAULT_VALUES = {
  email: '',
  password: '',
  name: '',
  country: '',
  skills: [] as Skill[],
  skillLevels: {} as Partial<Record<Skill, SkillLevel>>,
};

export type DefaultValues = typeof DEFAULT_VALUES;

/** Every field a clipper can edit on their profile. */
export interface ProfileValues extends DefaultValues {
  avatarUrl: string;
  description: string;
  portfolioUrl: string;
  discordUsername: string;
  twitterUrl: string;
  instagramUsername: string;
  clipSamples: User.ClipSample[];
  experiences: (typeof DEFAULT_EXPERIENCE)[];
  certificates: (typeof DEFAULT_CERTIFICATE)[];
}
