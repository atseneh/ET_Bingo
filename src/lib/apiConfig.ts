export const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'https://blakbingo.com/api';

export const API_ENDPOINTS = {
  // AccountController
  account: {
    login: '/account/login',
    register: '/account/register',
    logout: '/account/logout',
    me: '/account/me',
  },
  // BalanceController
  balance: {
    getBalance: (userId: string) => `/balance/${userId}/balance`,
    topUp: '/balance/topup',
    checkEligibility: (userId: string) => `/balance/${userId}/eligibility`,
    calculateBalance: (userId: string) => `/balance/${userId}/calculate-balance`,
    calculateCommission: '/balance/calculate/calculate-commission',
    updateEndGame: '/balance/save/end',
    checkBalance: '/balance/balance/check-balance',
  },
  // DashboardController
  dashboard: {
    index: '/dashboard/index',
    apiSettings: '/dashboard/api-settings',
  },
  // UserCommissionsController
  userCommissions: {
    edit: (userId: string) => `/usercommissions/edit/${userId}`,
    save: '/usercommissions/save',
    get: (userId: string) => `/usercommissions/${userId}`,
  },
};

export function buildApiUrl(endpoint: string): string {
  return `${API_BASE_URL}${endpoint}`;
} 