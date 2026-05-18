import axios, { AxiosInstance } from 'axios';
import { getSession } from 'next-auth/react';

let client: AxiosInstance | null = null;

function getClient(): AxiosInstance {
  if (!client) {
    client = axios.create({
      baseURL: `${process.env['NEXT_PUBLIC_API_URL'] ?? 'http://localhost:4000'}/api/v1`,
      timeout: 15_000,
    });

    client.interceptors.request.use(async (config) => {
      if (typeof window !== 'undefined') {
        const session = await getSession();
        if (session?.accessToken) {
          config.headers['Authorization'] = `Bearer ${session.accessToken}`;
        }
      }
      return config;
    });

    client.interceptors.response.use(
      (res) => res.data,
      (err) => {
        if (err.response?.status === 401 && typeof window !== 'undefined') {
          window.location.href = '/login';
        }
        return Promise.reject(err);
      },
    );
  }
  return client;
}

// Analytics
export const analyticsApi = {
  getDashboard: () => getClient().get('/analytics/dashboard'),
  getUserGrowth: (days?: number) => getClient().get('/analytics/user-growth', { params: { days } }),
  getRevenue: (days?: number) => getClient().get('/analytics/revenue', { params: { days } }),
};

// Users
export const usersApi = {
  getAll: (params?: Record<string, unknown>) => getClient().get('/users', { params }),
  getById: (id: string) => getClient().get(`/users/${id}`),
  update: (id: string, data: Record<string, unknown>) => getClient().patch(`/users/${id}`, data),
  ban: (id: string, data: { reason: string; expiresAt?: string }) =>
    getClient().post(`/users/${id}/ban`, data),
  unban: (id: string) => getClient().post(`/users/${id}/unban`),
  delete: (id: string) => getClient().delete(`/users/${id}`),
};

// Payments
export const paymentsApi = {
  getHistory: () => getClient().get('/payments/history'),
};

// Subscriptions
export const subscriptionsApi = {
  getPlans: () => getClient().get('/subscriptions/plans'),
};

// Broadcast
export const broadcastApi = {
  send: (data: { body: string; locale?: string; targetRole?: string; scheduledAt?: string }) =>
    getClient().post('/notifications/broadcast', data),
};
