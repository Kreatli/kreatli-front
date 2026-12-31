import { Common } from '../typings/common';
import { api } from './api';

export const requestPromotionAvailability = async () => {
  return api.get('/promotions/availability').then((res) => res.data);
};

/** Returns the link to the payment page. The API turns the promotion on once the payment is confirmed. */
export const requestPromotionCheckout = async (jobOfferId: Common.Id) => {
  return api.post(`/job-offer/${jobOfferId}/promotion`, {}).then((res) => res.data);
};

/** What became of the creator's last payment for a job. Null when there never was one. */
export const requestPromotionStatus = async (jobOfferId: Common.Id) => {
  return api.get(`/job-offer/${jobOfferId}/promotion`).then((res) => res.data);
};

/** For admins. Takes the job off the top without a refund. */
export const requestPromotionRemove = async (jobOfferId: Common.Id, reason: string) => {
  return api.post(`/job-offer/${jobOfferId}/promotion/remove`, { reason }).then((res) => res.data);
};

/** Counts a view for a promoted job. The API leaves out repeat visits, bots and the job's creator. */
export const requestPromotionView = async (jobOfferId: Common.Id) => {
  await api.post(`/job-offer/${jobOfferId}/view`, {});
};
