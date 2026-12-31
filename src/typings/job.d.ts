/* eslint-disable @typescript-eslint/indent */
import { Availability } from './availability';
import { Clipping } from './clipping';
import { Common } from './common';
import { Payment } from './payment';
import { Skill } from './skill';
import { User } from './user';

export namespace Job {
  export interface Offer {
    _id: Common.Id;
    additionalInformation: string;
    applications: Application[];
    applicationsCount: number;
    availability: Availability.Type;
    availabilityDuration?: Availability.ProjectBase;
    /** Only for clippers. Missing until the API supports boosts. */
    boostSlotsLeft?: number;
    creationDate: Date;
    creator: User.ShortInfoCreator;
    description: string;
    expiresAt?: string;
    hasApplied?: boolean;
    hiredProfessional: Common.Id;
    isExpired?: boolean;
    location: 'remote' | string;
    niches?: Clipping.Niche[];
    paymentPreferences: Payment.Preference[];
    paymentType: Payment.Type;
    paymentValue: number;
    paymentValueTo: number;
    /** Monthly jobs only. Missing on jobs posted before it existed. */
    clipsPerMonth?: number;
    /** Monthly jobs only. */
    turnaround?: Payment.Turnaround;
    /** What the creator pays for one test clip. Missing when there is no paid test. */
    testClipPay?: number;
    /** Per-view jobs only. The most one clip can earn. */
    maxPayPerClip?: number;
    /** Per-view jobs only. Views a clip needs before it pays anything. */
    minViews?: number;
    /** The creator paid to show this job above the others. */
    isPromoted?: boolean;
    /** Only the job's creator gets this. */
    promotedUntil?: string;
    /** Counted since the promotion started. Only the job's creator gets this. */
    promotionStats?: { views: number; applications: number; isExtended: boolean };
    platforms?: Clipping.Platform[];
    reviews: {
      creator: Review | null;
      professional: Review | null;
    };
    shortDescription: string;
    skills: Skill[];
    status: 'posted' | 'ongoing' | 'completed' | 'canceled';
    title: string;
  }

  export interface Application {
    _id: Common.Id;
    creationDate: Date;
    coverLetter: string;
    /** The clipper used a Clipper Pro boost on this application. Missing until the API supports boosts. */
    isBoosted?: boolean;
    professional: User.Applicant;
    sampleClips?: string[];
    status: 'pending' | 'hired' | 'rejected' | 'canceled';
  }

  export interface Review {
    _id: string;
    comment: string;
    rating: number;
    reason: '' | 'satisfied' | 'not-satisfied';
    creationDate: Date;
  }

  export type OfferReviewPayload = Omit<Review, '_id' | 'creationDate'>;
  export type OfferPayload = Omit<
    Offer,
    | '_id'
    | 'applications'
    | 'creator'
    | 'applicationsCount'
    | 'boostSlotsLeft'
    | 'creationDate'
    | 'expiresAt'
    | 'isExpired'
    | 'isPromoted'
    | 'promotedUntil'
    | 'promotionStats'
    | 'status'
    | 'hiredProfessional'
    | 'reviews'
  >;
}
