// services/auth.service.ts
import { apiClient } from '@/lib/api-client';


export type LoginResponse = {
  success: boolean;
  token: string;
  refreshToken: string;
  user: {
    id: string;
    username: string;
    email: string;
    fullName: string;
    phoneNumber: string;
    address: string;
    shopName: string;
    adminRole: number;
  };
};

export type RegisterPayload = {
  username: string;
  password: string;
  ConfirmPassword: string;
  fullName: string;
  phoneNumber: string;
  address: string;
  Email: string;
  shopName: string;
};

export const AuthService = {
  async login(username: string, password: string): Promise<LoginResponse> {
    try {
      return await apiClient.request<LoginResponse>('/account/login', { method: 'POST', body: { username, password } });
    } catch {
      return { success: false, token: '', refreshToken: '', user: { id: '', username: '', email: '', fullName: '', phoneNumber: '', address: '', shopName: '', adminRole: 0 } };
    }
  },

  async register(payload: RegisterPayload): Promise<{ success: boolean }> {
    try {
      return await apiClient.request('/account/register', { method: 'POST', body: payload });
    } catch {
      return { success: false };
    }
  },

  async logout(token: string): Promise<{ success: boolean }> {
    try {
      return await apiClient.authenticatedRequest('/account/logout', token, { method: 'POST' });
    } catch {
      return { success: false };
    }
  },

  async getProfile(token: string): Promise<LoginResponse['user']> {
    try {
      return await apiClient.authenticatedRequest('/account/profile', token);
    } catch {
      return { id: '', username: '', email: '', fullName: '', phoneNumber: '', address: '', shopName: '', adminRole: 0 };
    }
  },

  async checkAdmin(token: string): Promise<{ isAdmin: boolean }> {
    try {
      return await apiClient.authenticatedRequest('/account/is-admin', token);
    } catch {
      return { isAdmin: false };
    }
  },

  async getApiSettings(token: string): Promise<any> {
    try {
      return await apiClient.authenticatedRequest('/account/api-settings', token);
    } catch {
      return {};
    }
  },
};