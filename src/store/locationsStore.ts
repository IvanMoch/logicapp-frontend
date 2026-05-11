import { create } from 'zustand';
import { apiClient } from '../api/client';
import { Batch } from './batchesStore';

export interface Location {
  id: string;
  zone: string;
  block: string;
  level: string;
  capacity: number | null;
  batches: {
    id: string;
    quantity: number;
    batch: Batch;
  }[];
}

interface LocationsState {
  locations: Location[];
  loading: boolean;
  fetchLocations: () => Promise<void>;
  createLocation: (data: any) => Promise<void>;
  assignBatch: (batchId: string, locationId: string, quantity: number) => Promise<void>;
  moveBatch: (
    batchId: string,
    fromLocationId: string,
    toLocationId: string,
    quantity: number,
  ) => Promise<void>;
}

export const useLocationsStore = create<LocationsState>((set, get) => ({
  locations: [],
  loading: false,

  fetchLocations: async () => {
    set({ loading: true });
    try {
      const response = await apiClient.get('/locations');
      set({ locations: response.data, loading: false });
    } catch (error) {
      console.error(error);
      set({ loading: false });
    }
  },

  createLocation: async (data) => {
    set({ loading: true });
    try {
      await apiClient.post('/locations', data);
      await get().fetchLocations();
    } catch (error) {
      console.error(error);
      set({ loading: false });
      throw error;
    }
  },

  assignBatch: async (batchId, locationId, quantity) => {
    set({ loading: true });
    try {
      await apiClient.post('/locations/assign', { batchId, locationId, quantity });
      await get().fetchLocations();
    } catch (error) {
      console.error(error);
      set({ loading: false });
      throw error;
    }
  },

  moveBatch: async (batchId, fromLocationId, toLocationId, quantity) => {
    set({ loading: true });
    try {
      await apiClient.post('/locations/move', {
        batchId,
        fromLocationId,
        toLocationId,
        quantity,
      });
      await get().fetchLocations();
    } catch (error) {
      console.error(error);
      set({ loading: false });
      throw error;
    }
  },
}));
