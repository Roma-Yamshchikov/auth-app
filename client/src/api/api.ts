import axios from 'axios';

const SERVER_HOST = import.meta.env.VITE_API_URL;

export const api = axios.create({
  baseURL: SERVER_HOST,
  withCredentials: true,
});
