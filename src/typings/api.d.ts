import { Availability } from './availability';
import { Chat } from './chat';
import { Clipping } from './clipping';
import { Common } from './common';
import { Feed } from './feed';
import { Invitation } from './invitation';
import { Job } from './job';
import { Notifications } from './notifications';
import { Pagination } from './pagination';
import { Skill, SkillLevel } from './skill';
import { Tasks } from './tasks';
import { User } from './user';

export interface UploadApiResponse {
  public_id: string;
  version: number;
  signature: string;
  width: number;
  height: number;
  format: string;
  resource_type: 'image' | 'video' | 'raw' | 'auto';
  created_at: string;
  tags: Array<string>;
  pages: number;
  bytes: number;
  type: string;
  etag: string;
  placeholder: boolean;
  url: string;
  secure_url: string;
  access_mode: string;
  original_filename: string;
  moderation: Array<string>;
  access_control: Array<string>;
  colors?: [string, number][];
}

export namespace Api {
  export type Get =
    | '/chat-requests'
    | '/chat/:id'
    | '/chat/:id/messages'
    | '/creator/:id/job-offers'
    | '/creator/job-offers'
    | '/creators'
    | '/dashboard'
    | '/job-offer/:id'
    | '/job-offer/:id/others'
    | '/job-offers'
    | '/leaderboard'
    | '/notifications'
    | '/notifications/unread-messages-count'
    | '/posts'
    | '/professional/:id/job-applications'
    | '/professional/job-applications'
    | '/professionals'
    | '/job-offer/:id/promotion'
    | '/promotions/availability'
    | '/members'
    | '/rejected-users'
    | '/unverified-users'
    | '/user'
    | '/user/:id'
    | '/user/:id/connections'
    | '/user/:id/posts'
    | '/user/posts'
    | '/user/tasks'
    | '/users'
    | '/users/removed';

  export type Post =
    | '/auth/activate'
    | '/auth/change-password'
    | '/auth/google'
    | '/auth/google/signup-creator'
    | '/auth/google/signup-professional'
    | '/auth/reset-password'
    | '/auth/signin'
    | '/auth/signup-creator'
    | '/auth/signup-professional'
    | '/auth/sso-creator'
    | '/chat/:id/messages/read'
    | '/contact'
    | '/job-alerts'
    | '/job-alerts/confirm'
    | '/job-alerts/unsubscribe'
    | '/job-offer'
    | '/job-offer/:id/application'
    | '/job-offer/:id/application/:id/accept'
    | '/job-offer/:id/application/:id/cancel'
    | '/job-offer/:id/application/:id/reject'
    | '/job-offer/:id/cancel'
    | '/job-offer/:id/complete'
    | '/job-offer/:id/promotion'
    | '/job-offer/:id/promotion/remove'
    | '/job-offer/:id/renew'
    | '/job-offer/:id/review'
    | '/job-offer/:id/view'
    | '/notifications/mark-all-read'
    | '/post'
    | '/post/:id/comment'
    | '/post/:id/comment/:id/like'
    | '/post/:id/like'
    | '/pro/checkout'
    | '/pro/portal'
    | '/unverified-users/:id/accept'
    | '/unverified-users/:id/reject'
    | '/unverified-users/reject'
    | '/unverified-users/:id/resend-activation-link'
    | '/upload/file'
    | '/upload/image'
    | '/user/:id/invitation'
    | '/user/:id/invitation/accept'
    | '/user/:id/invitation/reject'
    | '/user/:id/send-email'
    | '/user/update-youtube-info'
    | '/users/remove';

  export type Put = '/post/:id' | '/chat/:id' | '/notification/:id' | '/user';

  export type Delete = '/user/:id';

  export interface GetParams {
    '/professionals': {
      skills?: Skill | Skill[];
      skillLevel?: SkillLevel | SkillLevel[];
      tier?: string | string[];
      location?: string | string[];
      search?: string;
    } & Pagination.Params;
    '/job-offers': {
      skills?: Skill | Skill[];
      location?: string | string[];
      search?: string;
      availability?: Availability.Type | Availability.Type[];
      availabilityDuration?: Availability.ProjectBase | Availability.ProjectBase[];
      niches?: Clipping.Niche | Clipping.Niche[];
      platforms?: Clipping.Platform | Clipping.Platform[];
    } & Pagination.Params;
    '/user/posts': Pagination.Params;
    '/user/:id/posts': Pagination.Params;
    '/user/:id/connections': Pagination.Params;
    '/creator/job-offers': { status: Job.Offer['status'] } & Pagination.Params;
    '/creator/:id/job-offers': Pagination.Params;
    '/professional/job-applications': {
      status: Job.Application['status'];
    } & Pagination.Params;
    '/professional/:id/job-applications': Pagination.Params;
    '/posts': {
      isFeedback?: boolean;
      myPosts?: boolean;
    } & Pagination.Params;
    '/chat/:id/messages': Pagination.Params;
    '/notifications': Pagination.Params;
    '/creators': Pagination.Params;
    '/members': Pagination.Params;
    '/unverified-users': Pagination.Params;
    '/rejected-users': Pagination.Params;
    '/users/removed': Pagination.Params;
  }

  export interface GetResponse {
    '/user': User.Type & {
      exceededLimits: {
        jobOffers: boolean;
        jobApplications: boolean;
        invitations: boolean;
      };
    };
    '/user/posts': {
      posts: Feed.Post[];
      postsCount: number;
    };
    '/user/:id': User.Type;
    '/user/:id/connections': {
      connections: User.ShortInfo[];
      connectionsCount: number;
      invitations: Invitation[];
    };
    '/user/:id/posts': {
      posts: Feed.Post[];
      postsCount: number;
    };
    '/user/tasks': {
      ongoingTasks: Tasks.Task[];
      newTasks: Tasks.Task[];
    };
    '/users': User.ShortInfo[];
    '/creators': {
      users: (User.ShortInfo & {
        registrationDate: string;
      })[];
      total: number;
    };
    '/professionals': {
      professionals: User.Professional[];
      professionalsCount: number;
    };
    '/job-offer/:id/promotion': {
      status: 'held' | 'expired' | 'active' | 'ended' | 'removed' | 'refund-due' | null;
    };
    '/promotions/availability': {
      slotsLeft: number;
      /** When a spot next frees up. Only sent when none are left. */
      nextFreeAt?: string;
    };
    '/job-offer/:id': Job.Offer;
    '/job-offer/:id/others': Job.Offer[];
    '/job-offers': {
      jobOffers: Job.Offer[];
      jobOffersCount: number;
    };
    '/creator/job-offers': {
      jobOffers: Job.Offer[];
      jobOffersCount: number;
    };
    '/creator/:id/job-offers': Job.Offer[];
    '/professional/job-applications': {
      jobApplications: Job.Offer[];
      jobApplicationsCount: number;
    };
    '/professional/:id/job-applications': Job.Offer[];
    '/posts': {
      posts: Feed.Post[];
      postsCount: number;
    };
    '/chat/:id': Chat.Type;
    '/chat/:id/messages': {
      messages: Chat.Message[];
      messagesCount: number;
    };
    '/chat-requests': Chat.Type[];
    '/dashboard': {
      earnedToday: number;
      earnedTomorrow: number;
      dailyLimit: number;
      userTier: number;
      userPoints: number;
    };
    '/leaderboard': (User.ShortInfo & { tierPoints: number })[];
    '/notifications': {
      notifications: Notifications.Notification[];
      notificationsCount: number;
      unreadNotificationsCount: number;
    };
    '/notifications/unread-messages-count': {
      unreadMessagesCount: number;
    };
    '/members': GetResponse['/unverified-users'];
    '/unverified-users': {
      users: (User.ShortInfo & {
        isEmailVerified: boolean;
        registrationDate: string;
      })[];
      total: number;
    };
    '/rejected-users': {
      users: (User.ShortInfo & {
        isEmailVerified: boolean;
        registrationDate: string;
      })[];
      total: number;
    };
    '/users/removed': {
      users: (User.ShortInfo & {
        isEmailVerified: boolean;
        registrationDate: string;
      })[];
      total: number;
    };
  }

  export interface PostPayload {
    '/auth/signup-creator': {
      email: string;
      password: string;
      channelUrl: string;
      name?: string;
    };
    '/auth/signup-professional': any; // TODO: change to payload type
    '/auth/google': { access_token: string };
    '/auth/google/signup-creator': { signUpToken: string; channelUrl: string; name?: string };
    '/auth/google/signup-professional': any; // TODO: change to payload type
    '/auth/sso-creator': any; // TODO: change to payload type
    '/auth/signin': {
      email: string;
      password: string;
    };
    '/auth/activate': {
      token: string;
    };
    '/auth/reset-password': {
      email: string;
    };
    '/auth/change-password': {
      token: string;
      password: string;
    };
    '/upload/image': FormData;
    '/upload/file': FormData;
    '/user/update-youtube-info': {};
    '/user/:id/invitation': {
      message: string;
      inviter: Id;
    };
    '/user/:id/invitation/accept': {
      invitationId: Id;
    };
    '/user/:id/invitation/reject': {
      invitationId: Id;
    };
    '/job-offer': Job.OfferPayload;
    '/job-offer/:id/application': {
      coverLetter: string;
      sampleClips?: string[];
      isBoosted?: boolean;
    };
    '/job-alerts': { email: string };
    '/job-alerts/confirm': { token: string };
    '/job-alerts/unsubscribe': { token: string };
    '/job-offer/:id/complete': Job.OfferReviewPayload;
    '/job-offer/:id/promotion': {};
    '/job-offer/:id/promotion/remove': { reason: string };
    '/job-offer/:id/view': {};
    '/pro/checkout': {};
    '/pro/portal': {};
    '/job-offer/:id/review': Job.OfferReviewPayload;
    '/post': Feed.PostPayload;
    '/post/:id/like': {};
    '/post/:id/comment': Feed.CommentPayload;
    '/post/:id/comment/:id/like': {};
    '/chat/:id/messages/read': {
      ids: Common.Id[];
    };
    '/notifications/mark-all-read': {};
    '/contact': {
      email: string;
      name: string;
      message: string;
    };
    '/unverified-users/:id/reject': {
      message: string;
    };
    '/unverified-users/reject': {
      message: string;
      ids: Common.Id[];
    };
    '/unverified-users/:id/resend-activation-link': {};
    '/user/:id/send-email': {
      subject: string;
      message: string;
    };
    '/users/remove': {
      ids: Common.Id[];
    };
  }

  export interface PostResponse {
    '/auth/signup-creator': User.Creator;
    '/auth/signup-professional': User.Professional;
    '/auth/google': { user: User.Type; token: string } | { signUpToken: string; email: string; name?: string };
    '/auth/google/signup-creator': { user: User.Creator; token: string };
    '/auth/google/signup-professional': { user: User.Professional; token: string };
    '/auth/sso-creator': {
      user: User.Creator;
      token: string;
    };
    '/auth/signin': {
      user: User.Type;
      token: string;
    };
    '/auth/activate': {
      message: string;
    };
    '/auth/reset-password': {
      message: string;
    };
    '/auth/change-password': User.Type;
    '/upload/image': UploadApiResponse;
    '/upload/file': UploadApiResponse;
    '/user/update-youtube-info': User.Creator;
    '/user/:id/invitation': User.Type;
    '/user/:id/invitation/accept': {
      inviter: User.Type;
      invitee: User.Type;
    };
    '/user/:id/invitation/reject': {
      inviter: User.Type;
      invitee: User.Type;
    };
    '/job-offer': Job.Offer;
    '/job-alerts': { message: string };
    '/job-alerts/confirm': { message: string };
    '/job-alerts/unsubscribe': { message: string };
    '/job-offer/:id/cancel': Job.Offer;
    '/job-offer/:id/renew': Job.Offer;
    '/job-offer/:id/complete': Job.Offer;
    '/job-offer/:id/promotion': { url: string };
    '/job-offer/:id/promotion/remove': { message: string };
    '/job-offer/:id/view': void;
    '/pro/checkout': { url: string };
    '/pro/portal': { url: string };
    '/job-offer/:id/review': Job.Offer;
    '/job-offer/:id/application': Job.Offer;
    '/job-offer/:id/application/:id/reject': Job.Offer;
    '/job-offer/:id/application/:id/accept': Job.Offer;
    '/job-offer/:id/application/:id/cancel': Job.Offer;
    '/post': Feed.Post;
    '/post/:id/like': Feed.Post;
    '/post/:id/comment': Feed.Post;
    '/post/:id/comment/:id/like': Feed.Post;
    '/chat/:id/messages/read': undefined;
    '/unverified-users/:id/accept': User.Type;
    '/unverified-users/:id/reject': { message: string };
    '/unverified-users/reject': { message: string };
    '/unverified-users/:id/resend-activation-link': { message: string };
  }

  export interface PutPayload {
    '/post/:id': Partial<Feed.PostPayload>;
    '/chat/:id': { isRequest: boolean };
    '/notification/:id': { isRead: boolean };
    '/user': any; // TODO: change to payload type
  }

  export interface PutResponse {
    '/post/:id': Feed.Post;
    '/chat/:id': Chat.Type;
    '/notification/:id': Notifications.Notification;
  }

  export interface DeleteResponse {
    '/user/:id': User.Type;
  }
}
