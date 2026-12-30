import { Common } from './common';
import { File } from './file';
import { Skill, SkillLevel } from './skill';

export namespace User {
  export interface ShortInfoBase {
    _id: Common.Id;
    avatarUrl: string;
    connectionsCount: number;
    country: string;
    isVerified: boolean;
    name: string;
    tier: number;
    hasConnection?: boolean;
    hasInvitation?: boolean;
  }

  export interface ShortInfoCreator extends ShortInfoBase {
    role: 'creator';
    /** Missing for creators who joined with a Twitch, Kick or podcast link. */
    youtube?: {
      customUrl: string;
      topics: string[];
    };
  }

  export interface ShortInfoProfessional extends ShortInfoBase {
    role: 'professional';
    skills: Skill[];
  }

  /** A clipper as shown to the creator whose job they applied to. */
  export interface Applicant extends ShortInfoProfessional {
    clipSamples?: ClipSample[];
    portfolioUrl?: string;
    rating?: { average: number | null; count: number };
    skillLevels?: Partial<Record<Skill, SkillLevel>>;
  }

  export interface ClipSample {
    url: string;
    title?: string;
  }

  export type ShortInfo = ShortInfoProfessional | ShortInfoCreator;

  export interface Base extends ShortInfoBase {
    email: string;
    description: string;
    registrationDate: Date;
    connections: Common.Id[];
    isEmailVerified: boolean;
    isRejected?: boolean;
    isActive: boolean;
    tier: number;
    tierPoints: number;
    invitations: {
      _id: Common.Id;
      creationDate: Date;
      inviter: string;
      message?: string;
    }[];
  }

  export interface Admin extends Base {
    role: 'admin';
  }

  export interface Creator extends Base {
    role: 'creator';
    channelUrl?: string;
    youtubeUrl?: string;
    youtubeUrlOther?: string;
    discordUsername?: string;
    twitterUrl?: string;
    interestSkills: Skill[];
    youtube?: YoutubeInfo;
  }

  export interface Pro {
    /** 'none' means they never paid. */
    status: 'none' | 'active' | 'past_due' | 'canceled';
    boostsLeft: number;
    currentPeriodEnd?: string;
    /** Set when they have canceled but still have time left. */
    endsAt?: string;
  }

  export interface Professional extends Base {
    role: 'professional';
    /** Pays for Clipper Pro. Everyone can see it. Missing until the API supports it. */
    isPro?: boolean;
    /** Clipper Pro. Only on their own account, and missing until the API supports it. */
    pro?: Pro;
    clipSamples?: ClipSample[];
    portfolioUrl?: string;
    twitterUrl?: string;
    discordUsername?: string;
    instagramUsername?: string;
    skills: Skill[];
    skillLevels: Partial<Record<Skill, SkillLevel>>;
    experiences: {
      _id: Common.Id;
      imageUrl?: string;
      companyName: string;
      companyUrl: string;
      description: string;
    }[];
    certificates: {
      _id: Common.Id;
      name: string;
      file: File.Type | null;
      share: boolean;
    }[];
  }

  export interface YoutubeInfo {
    channelId: string;
    title: string;
    description: string;
    customUrl: string;
    publishedAt: Date;
    thumbnail: string;
    country: string;
    viewCount: number;
    subscriberCount: number;
    videoCount: number;
    topics: string[];
    bannerUrl?: string;
    lastUpdateAt: Date;
  }

  export type Type = Professional | Creator | Admin;
}
