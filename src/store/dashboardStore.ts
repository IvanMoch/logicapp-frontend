import { create } from 'zustand';
import { apiClient } from '../api/client';

interface DashboardState {
  kpis: {
    totalStock: number;
    inputsThisMonth: number;
    outputsThisMonth: number;
    projectedOutputs: number;
  };
  stockByCategory: { category: string; count: number }[];
  loading: boolean;
  error: string | null;
  fetchDashboardData: () => Promise<void>;
}

export const useDashboardStore = create<DashboardState>((set) => ({
  kpis: {
    totalStock: 0,
    inputsThisMonth: 0,
    outputsThisMonth: 0,
    projectedOutputs: 0,
  },
  stockByCategory: [],
  loading: false,
  error: null,

  fetchDashboardData: async () => {
    set({ loading: true, error: null });
    try {
      const [kpisRes, categoriesRes] = await Promise.all([
        apiClient.get('/dashboard/kpis'),
        apiClient.get('/dashboard/stock-by-category'),
      ]);
      
      set({ 
        kpis: kpisRes.data, 
        stockByCategory: categoriesRes.data, 
        loading: false 
      });
    } catch (err: any) {
      set({ error: err.message, loading: false });
    }
  },
}));
