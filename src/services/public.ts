import axios from 'axios';

import { Api } from '../typings/api';
import { Common } from '../typings/common';
import { Public } from '../typings/public';

// No token is needed here, so unlike `api` these requests also work on the server (getStaticProps).
const get = <T>(path: string, params?: object) => {
  return axios.get<T>(`${process.env.API_URL}/public${path}`, { params, timeout: 10000 }).then((res) => res.data);
};

export const requestPublicJobOffers = (params?: Api.GetParams['/job-offers']) => {
  return get<Public.JobOffers>('/job-offers', params);
};

export const requestPublicJobOffer = (id: Common.Id) => {
  return get<Public.JobOffer>(`/job-offers/${encodeURIComponent(id)}`);
};

export const requestPublicProfessionals = (params?: Api.GetParams['/professionals']) => {
  return get<Public.Professionals>('/professionals', params);
};

export const requestPublicProfessional = (id: Common.Id) => {
  return get<Public.Professional>(`/professionals/${encodeURIComponent(id)}`);
};

export const requestPublicSitemap = () => {
  return get<Public.Sitemap>('/sitemap');
};
