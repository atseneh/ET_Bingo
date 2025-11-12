// File deprecated: All shop logic is now derived from users. This file is no longer used.

import { apiClient } from '@/lib/api-client';

export type Shop = {
  id: number;
  name: string;
  address: string;
  percent: number;
  wage: number;
  open: boolean;
};

export const SpecialCategorieService = {
  async getShops(token: string): Promise<Shop[]> {
    try {
      const response = await apiClient.authenticatedRequest<any>(
        '/specialcategorie/shops',
        token
      );
      if (Array.isArray(response?.data)) {
        return response.data.map((item: any) => ({
          id: item.id ?? 0,
          name: item.name ?? '',
          address: item.address ?? '',
          percent: item.percent ?? 0,
          wage: item.wage ?? 0,
          open: item.open ?? false,
        }));
      }
      return [];
    } catch {
      return [];
    }
  },

  async addShop(token: string, shop: Omit<Shop, 'id'>): Promise<void> {
    try {
      await apiClient.authenticatedRequest('/specialcategorie/add-shop', token, {
        method: 'POST',
        body: shop,
      });
    } catch {
      // Silent fail
    }
  },

  async toggleShopOpen(token: string, id: number): Promise<void> {
    try {
      await apiClient.authenticatedRequest(`/specialcategorie/toggle-shop/${id}`, token, {
        method: 'PUT',
      });
    } catch {
      // Silent fail
    }
  },
}; 