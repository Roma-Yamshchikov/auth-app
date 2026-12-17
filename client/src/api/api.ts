import axios from 'axios';
import { accessTokenService } from './accessToken';

const SERVER_HOST = import.meta.env.VITE_API_URL;

export const api = axios.create({
  baseURL: SERVER_HOST,
  withCredentials: true,
});

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const failedRequest = error.config;

    if (
      error.response?.status === 401 &&
      failedRequest?.headers?.Authorization &&
      !failedRequest._retry
    ) {
      failedRequest._retry = true;

      try {
        const { data } = await api.get('/refresh');
        accessTokenService.save(data.accessToken);
        failedRequest.headers.Authorization = `Bearer ${data.accessToken}`;
        return api(failedRequest);
      } catch (refreshError) {
        accessTokenService.remove();
        window.location.href = '/login';
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  },
);
