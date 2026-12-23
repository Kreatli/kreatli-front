import axios from 'axios';

import { Api } from '../typings/api';

// No account is needed for job alerts, so these requests carry no token.
const post = <T extends '/job-alerts' | '/job-alerts/confirm' | '/job-alerts/unsubscribe'>(
  path: T,
  data: Api.PostPayload[T],
) => axios.post<{ message: string }>(`${process.env.API_URL}${path}`, data).then((res) => res.data);

export const requestJobAlert = (data: Api.PostPayload['/job-alerts']) => post('/job-alerts', data);

export const requestJobAlertConfirm = (token: string) => post('/job-alerts/confirm', { token });

export const requestJobAlertUnsubscribe = (token: string) => post('/job-alerts/unsubscribe', { token });
