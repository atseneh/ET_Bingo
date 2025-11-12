import { apiClient } from '@/lib/api-client';

export type SalesSummary = {
  id: number;
  date: string;
  shop: string;
  games: number;
  totalCommission: number;
  totalPercent: number;
  by: string;
};

export type SalesReport = {
  userName: string;
  numberOfGames: number;
  totalCommission: number;
  totalBalanceTransaction: number;
};

export type SalesReportApiResponse = {
  success: boolean;
  data: {
    salesReport: SalesReport;
    startDate: string;
    endDate: string;
  };
};

export type SaleDetail = {
  userId: string;
  userName: string;
  winningAmount: number;
  amount: number;
  dateTime: string;
  startedTime: string | null;
  endedTime: string | null;
  shopName: string | null;
  onCall: number;
  noCards: number;
  price: number;
  collected: number;
  commission: number;
  totalCommission: number;
};

export type UserSalesResponse = {
  success: boolean;
  data: {
    details: SaleDetail[];
    totalCommissionBalance: number;
    userId: string;
    date: string;
  };
};

export const SalesService = {
  async getSalesSummary(token: string, date: string): Promise<SalesSummary[]> {
    try {
      const response = await apiClient.authenticatedRequest<any>(
        `/sales/summary`,
        token,
        { params: { date } }
      );
      // Adapt backend data to SalesSummary[]
      if (Array.isArray(response?.data)) {
        return response.data.map((item: any) => ({
          id: item.id ?? 0,
          date: item.date ?? '',
          shop: item.shop ?? '',
          games: item.games ?? 0,
          totalCommission: item.totalCommission ?? 0,
          totalPercent: item.totalPercent ?? 0,
          by: item.by ?? '',
        }));
      }
      return [];
    } catch {
      return [];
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

  async getUserSales(token: string, userId: string, date: string): Promise<UserSalesResponse | null> {
    try {
      return await apiClient.authenticatedRequest('/dashboard/sales', token, {
        params: { userId, date },
      });
    } catch {
      return null;
    }
  },

  async getUserSalesPublic(token: string, userId: string, date: string): Promise<UserSalesResponse | null> {
    try {
      return await apiClient.authenticatedRequest('/dashboard/sales', token, {
        params: { userId, date },
      });
    } catch {
      return null;
    }
  },

  async getAdminSalesReport(token: string, startDate: string, endDate: string, username: string): Promise<any> {
    try {
      const response = await apiClient.authenticatedRequest<any>(
        '/dashboard/admin-sales-report',
        token,
        {
          params: { startDate, endDate, username },
        }
      );
      if (response.success) {
        return response.data;
      }
      return null;
    } catch {
      return null;
    }
  },
}; 