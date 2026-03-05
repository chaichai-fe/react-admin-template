import axios, {
  type AxiosInstance,
  type AxiosRequestConfig,
  type InternalAxiosRequestConfig,
} from 'axios';
import { message } from 'antd';
import type { ApiResponse } from '@/types/api';
import { storage } from '@/utils/storage';

const instance: AxiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  timeout: 15000,
});

instance.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = storage.get('auth-token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error),
);

instance.interceptors.response.use(
  (response) => {
    const res = response.data as ApiResponse;

    if (res.code === 0) {
      return res as unknown as typeof response;
    }

    if (res.code === 401) {
      storage.remove('auth-token');
      window.location.href = '/login';
      return Promise.reject(new Error(res.message || '登录已过期'));
    }

    message.error(res.message || '请求失败');
    return Promise.reject(new Error(res.message));
  },
  (error) => {
    const status = error?.response?.status;
    const msgMap: Record<number, string> = {
      400: '请求参数错误',
      401: '未授权，请重新登录',
      403: '拒绝访问',
      404: '请求地址不存在',
      500: '服务器内部错误',
    };
    message.error(msgMap[status] || error.message || '网络异常');
    return Promise.reject(error);
  },
);

async function request<T>(config: AxiosRequestConfig): Promise<T> {
  const res = await instance.request<ApiResponse<T>>(config);
  return (res as unknown as ApiResponse<T>).data;
}

export function get<T>(url: string, params?: object): Promise<T> {
  return request<T>({ method: 'GET', url, params });
}

export function post<T>(url: string, data?: object): Promise<T> {
  return request<T>({ method: 'POST', url, data });
}

export function put<T>(url: string, data?: object): Promise<T> {
  return request<T>({ method: 'PUT', url, data });
}

export function del<T>(url: string, params?: object): Promise<T> {
  return request<T>({ method: 'DELETE', url, params });
}

export default instance;
