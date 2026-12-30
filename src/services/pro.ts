import { api } from './api';

/** Returns the link to the payment page. The API turns Pro on once the payment is confirmed. */
export const requestProCheckout = async () => {
  return api.post('/pro/checkout', {}).then((res) => res.data);
};

/** Returns the link to the page where a member cancels or changes their card. */
export const requestProPortal = async () => {
  return api.post('/pro/portal', {}).then((res) => res.data);
};
