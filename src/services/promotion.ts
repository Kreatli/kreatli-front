import { Common } from '../typings/common';
import { api } from './api';

export const requestPromotionAvailability = async () => {
  return api.get('/promotions/availability').then((res) => res.data);
};

/** Returns the link to the payment page. The API turns the promotion on once the payment is confirmed. */
export const requestPromotionCheckout = async (jobOfferId: Common.Id) => {
  return api.post(`/job-offer/${jobOfferId}/promotion`, {}).then((res) => res.data);
};
