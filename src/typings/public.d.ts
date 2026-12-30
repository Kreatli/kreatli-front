/* eslint-disable @typescript-eslint/indent */
import { Common } from './common';
import { Job } from './job';
import { User } from './user';

/** What signed-out visitors and search engines get. Contact details are left out by the API. */
export namespace Public {
  export interface JobOffer
    extends Omit<
      Job.Offer,
      | 'additionalInformation'
      | 'applications'
      | 'creator'
      | 'hasApplied'
      | 'hiredProfessional'
      | 'promotedUntil'
      | 'promotionStats'
      | 'reviews'
    > {
    creator: Pick<User.ShortInfoCreator, 'avatarUrl' | 'name' | 'tier'>;
  }

  export interface Professional
    extends Pick<
      User.Professional,
      | '_id'
      | 'avatarUrl'
      | 'country'
      | 'description'
      | 'isPro'
      | 'isVerified'
      | 'name'
      | 'role'
      | 'skillLevels'
      | 'skills'
      | 'tier'
    > {
    experiences: Omit<User.Professional['experiences'][number], 'companyUrl'>[];
    clipSamplesCount?: number;
    hasPortfolio: boolean;
  }

  export interface JobOffers {
    jobOffers: JobOffer[];
    jobOffersCount: number;
  }

  export interface Professionals {
    professionals: Professional[];
    professionalsCount: number;
  }

  export interface Sitemap {
    jobOffers: { _id: Common.Id; creationDate: string }[];
    professionals: { _id: Common.Id }[];
  }
}
