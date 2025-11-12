// services/dashboard.service.ts
import { apiClient } from '@/lib/api-client';

export type UserProfile = {
  id: string;
  fullName: string;
  userName: string;
  shopName: string;
  address: string;
  role: 'Admin' | 'User';
  password?: string;
};

export type SalesReport = {
  userName: string;
  numberOfGames: number;
  totalCommission: number;
  totalBalanceTransaction: number;
};

export type JackpotTransaction = {
  id: string;
  dateTime: string;
  shopName: string;
  price: number;
  status: 'Deposit' | 'Withdraw';
};

export type JackpotTransactionsApiResponse = {
  success: boolean;
  data: JackpotTransaction[];
  totalBonus?: number;
};

export type SalesReportApiResponse = {
  success: boolean;
  data: {
    salesReport: SalesReport;
    startDate: string;
    endDate: string;
  };
};

export type User = {
  id: string;
  fullName: string;
  userName: string;
  shopName: string;
  address: string;
  phoneNumber: string;
  isActive: boolean;
  isAdmin: boolean;
  gameRule?: 'none' | 'ByAmount' | 'ByGame';
};

export type UsersApiResponse = {
  success: boolean;
  data: User[];
};

export type UserApiResponse = {
  success: boolean;
  data: User;
};

export type UserUpdatePayload = {
  id: string;
  userName: string;
  fullName: string;
  phoneNumber: string;
  address: string;
  shopName: string;
  isActive: boolean;
  isAdmin: boolean;
  gameRule: 'none' | 'ByAmount' | 'ByGame';
};

// Cache state outside the object
let dashboardCache: {
  data: any;
  timestamp: number;
  promise: Promise<any> | null;
} = {
  data: null,
  timestamp: 0,
  promise: null
};

const DASHBOARD_CACHE_TTL = 30000; // 30 seconds

export const DashboardService = {
  async getSummary(token: string): Promise<any> {
    try {
      const response = await apiClient.authenticatedRequest<any>('/dashboard/summary', token);
      return response?.data ?? {};
    } catch {
      return {};
    }
  },

  async getSalesReport(token: string, startDate: string, endDate: string): Promise<SalesReport | null> {
    try {
      const response: SalesReportApiResponse = await apiClient.authenticatedRequest(
        '/dashboard/sales-report',
        token,
        {
          params: { startDate, endDate },
        }
      );
      if (response.success) {
        return response.data.salesReport;
      }
      return null;
    } catch {
      return null;
    }
  },

  async getSalesHistory(token: string, userId: string, pageNumber: number, pageSize: number): Promise<any> {
    try {
      const response = await apiClient.authenticatedRequest<any>('/dashboard/sales-history', token, {
        params: { userId, pageNumber, pageSize },
      });
      return response?.data ?? { sales: [], totalCount: 0 };
    } catch {
      return { sales: [], totalCount: 0 };
    }
  },

  async getProfile(token: string): Promise<UserProfile | null> {
    try {
      const response = await apiClient.authenticatedRequest<any>('/dashboard/profile', token);
      return response?.data ?? null;
    } catch {
      return null;
    }
  },

  async updateProfile(token: string, profile: Partial<UserProfile>): Promise<{ success: boolean }> {
    try {
      const response = await apiClient.authenticatedRequest<any>('/dashboard/profile', token, {
        method: 'POST',
        body: profile,
      });
      return { success: response?.success ?? false };
    } catch {
      return { success: false };
    }
  },

  async getUsers(token: string): Promise<User[]> {
    try {
      const response: UsersApiResponse = await apiClient.authenticatedRequest('/dashboard/users', token);
      return response.success ? response.data : [];
    } catch {
      return [];
    }
  },

  async getUserDetails(token: string, userId: string): Promise<User | null> {
    try {
      // Use the /dashboard/edit-user GET endpoint which returns complete user data including gameRule
      const response: UserApiResponse = await apiClient.authenticatedRequest(
        '/dashboard/edit-user',
        token,
        { params: { userId } }
      );
      
      if (response.success && response.data) {
        return response.data;
      }
      
      // Fallback to users list if the edit-user endpoint fails
      const users = await this.getUsers(token);
      const user = users.find((user) => user.id === userId) || null;
      return user;
    } catch {
      // Final fallback to users list
      try {
        const users = await this.getUsers(token);
        return users.find((user) => user.id === userId) || null;
      } catch {
        return null;
      }
    }
  },

  async updateUser(token: string, payload: UserUpdatePayload): Promise<{ success: boolean; message?: string }> {
    try {
      return await apiClient.authenticatedRequest('/dashboard/edit-user', token, {
        method: 'POST',
        body: payload,
      });
    } catch (error) {
      const err = error as Error;
      return { success: false, message: err.message };
    }
  },

  async addUser(
    token: string,
    payload: { userName: string; fullName: string; phoneNumber: string; address: string; shopName: string; password: string }
  ): Promise<{ success: boolean; message?: string }> {
    try {
      // Use the working Account/register endpoint instead of dashboard/add-user
      // Automatically add required fields without changing the UI form
      return await apiClient.authenticatedRequest('/Account/register', token, {
        method: 'POST',
        body: {
          username: payload.userName,
          password: payload.password,
          ConfirmPassword: payload.password, // Duplicate password for confirmation
          fullName: payload.fullName,
          phoneNumber: payload.phoneNumber,
          address: payload.address,
          Email: `${payload.userName}@bingo.local`, // Generate valid email from username
          shopName: payload.shopName
        },
      });
    } catch (error) {
      const err = error as Error;
      return { success: false, message: err.message };
    }
  },

  async updateUserPassword(token: string, userId: string, newPassword: string): Promise<{ success: boolean; message?: string }> {
    try {
      const response: { success?: boolean; message?: string } = await apiClient.authenticatedRequest('/dashboard/update-user-password', token, {
        method: 'POST',
        body: { UserId: userId, NewPassword: newPassword },
      });
      return { success: response?.success ?? false, message: response?.message };
    } catch (error) {
      const err = error as Error;
      return { success: false, message: err.message };
    }
  },

  async getDashboardData(token: string): Promise<any> {
    // Return cached data if still valid
    if (dashboardCache.data && 
        (Date.now() - dashboardCache.timestamp) < DASHBOARD_CACHE_TTL) {
      return dashboardCache.data;
    }

    // If request is already in progress, return the same promise
    if (dashboardCache.promise) {
      return dashboardCache.promise;
    }

    // Make new request
    dashboardCache.promise = (async () => {
      try {
        const response = await apiClient.authenticatedRequest<any>('/dashboard/index', token);
        const data = response?.data ?? {};
        
        // Update cache
        dashboardCache.data = data;
        dashboardCache.timestamp = Date.now();
        dashboardCache.promise = null;
        
        return data;
      } catch {
        dashboardCache.promise = null; // Reset promise on error
        return {};
      }
    })();

    return dashboardCache.promise;
  },

  async getSalesData(
    token: string,
    params: { userId: string; date: string; filterType: string }
  ): Promise<any> {
    try {
      const response = await apiClient.authenticatedRequest<any>(
        '/dashboard/sales',
        token,
        {
          params: {
            userId: params.userId,
            date: params.date,
            filterType: params.filterType,
          },
        }
      );
      console.log("Sales Data Response 1:", response);
      return response;
    } catch (error) {
      return { success: false, data: null, error: (error as Error).message };
    }
  },

  async deactivateUser(token: string, userId: string): Promise<{ success: boolean; message?: string }> {
    try {
      return await apiClient.authenticatedRequest('/dashboard/ToggleUserStatus/' + userId, token, {
        method: 'PUT',
      });
    } catch (error) {
      const err = error as Error;
      return { success: false, message: err.message };
    }
  },

  async getJackpotTransactions(
    token: string,
    params: { userId: string; date: string }
  ): Promise<JackpotTransactionsApiResponse> {
    try {
      const response = await apiClient.authenticatedRequest<any>(
        '/dashboard/bonus',
        token,
        {
          params: {
            userId: params.userId,
            date: params.date,
          },
        }
      );
      console.log("Jackpot Transactions Response:", response);
      
      // Transform backend response to frontend format
      if (response && response.data && Array.isArray(response.data.details)) {
        const transformedData = response.data.details.map((item: any, index: number) => ({
          id: `${item.id || index}-${item.date || Date.now()}-${index}`, // Create unique ID
          dateTime: item.date || '',
          shopName: item.shopName || '',
          price: item.transactionAmount || 0,
          status: item.transactionType === 'Deposit' ? 'Deposit' : 'Withdraw'
        }));
        
        return {
          success: true,
          data: transformedData,
          totalBonus: response.data.totalBonus || 0
        };
      }
      
      return { success: false, data: [] };
    } catch (error) {
      return { success: false, data: [] };
    }
  },

  // Clear cache manually if needed (for logout or force refresh)
  clearDashboardCache(): void {
    dashboardCache = {
      data: null,
      timestamp: 0,
      promise: null
    };
  }
};