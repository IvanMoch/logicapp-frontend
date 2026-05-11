import { create } from 'zustand';
import { apiClient } from '../api/client';

export interface Movement {
  id: string;
  type: 'IN' | 'OUT' | 'ADJUSTMENT';
  date: string;
  pdfUrl?: string;
  details: {
    quantity: number;
    batch: {
      batchCode: string;
      product: { name: string; sku: string };
    };
  }[];
}

interface MovementsState {
  movements: Movement[];
  loading: boolean;
  fetchMovements: () => Promise<void>;
  createMovement: (data: any) => Promise<string>;
}

export const useMovementsStore = create<MovementsState>((set, get) => ({
  movements: [],
  loading: false,

  fetchMovements: async () => {
    set({ loading: true });
    try {
      const response = await apiClient.get('/movements');
      set({ movements: response.data, loading: false });
    } catch (error) {
      console.error(error);
      set({ loading: false });
    }
  },

  createMovement: async (data) => {
    set({ loading: true });
    try {
      const response = await apiClient.post('/movements', data);
      await get().fetchMovements();
      return response.data.id; // Retornamos el ID para poder descargar el PDF luego
    } catch (error) {
      console.error(error);
      set({ loading: false });
      throw error;
    }
  }
}));
