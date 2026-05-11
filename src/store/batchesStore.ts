import { create } from 'zustand';
import { apiClient } from '../api/client';
import { Product } from './productsStore';

export type ExpirationSeverity = 'critical' | 'urgent' | 'caution';

export interface Batch {
  id: string;
  batchCode: string;
  expirationDate: string;
  currentQuantity: number;
  product: Product;
  daysUntilExpiration?: number;
  severity?: ExpirationSeverity;
}

interface BatchesState {
  batches: Batch[];
  expiringBatches: Batch[];
  loading: boolean;
  fetchBatches: () => Promise<void>;
  fetchExpiringBatches: () => Promise<void>;
  createBatch: (data: any) => Promise<void>;
}

export const useBatchesStore = create<BatchesState>((set, get) => ({
  batches: [],
  expiringBatches: [],
  loading: false,

  fetchBatches: async () => {
    set({ loading: true });
    try {
      const response = await apiClient.get('/batches');
      set({ batches: response.data, loading: false });
    } catch (error) {
      console.error(error);
      set({ loading: false });
    }
  },

  fetchExpiringBatches: async () => {
    try {
      const response = await apiClient.get('/batches/expiring');
      set({ expiringBatches: response.data });
    } catch (error) {
      console.error(error);
    }
  },

  createBatch: async (data) => {
    set({ loading: true });
    try {
      await apiClient.post('/batches', data);
      await get().fetchBatches();
      await get().fetchExpiringBatches();
    } catch (error) {
      console.error(error);
      set({ loading: false });
      throw error;
    }
  }
}));
