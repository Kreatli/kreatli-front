import { api } from './api';

export const requestDashboardData = async () => {
  return api.get('/dashboard').then((res) => res.data);
};
