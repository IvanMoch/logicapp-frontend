import { create } from 'zustand';
import { apiClient } from '../api/client';

export type AlertRecommendation = {
  id: string;
  alertKey: string;
  alertType: 'EXPIRATION' | 'LOW_STOCK';
  accionInmediata: string;
  canalSugerido: string;
  descuentoPct: number;
  clienteObjetivo: string;
  justificacionEstacional: string;
  generatedAt: string;
};

interface RecommendationsState {
  byKey: Record<string, AlertRecommendation>;
  loading: boolean;
  regenerating: Record<string, boolean>;
  error: string | null;
  fetchActive: () => Promise<void>;
  regenerate: (alertKey: string) => Promise<void>;
  reset: () => void;
}

export const useRecommendationsStore = create<RecommendationsState>((set, get) => ({
  byKey: {},
  loading: false,
  regenerating: {},
  error: null,

  fetchActive: async () => {
    set({ loading: true, error: null });
    try {
      const response = await apiClient.get<AlertRecommendation[]>('/ai/recommendations/active');
      const map: Record<string, AlertRecommendation> = {};
      response.data.forEach(r => {
        map[r.alertKey] = r;
      });
      set({ byKey: map, loading: false });
    } catch (e: any) {
      console.error(e);
      set({ loading: false, error: e?.message ?? 'Error al cargar recomendaciones IA' });
    }
  },

  regenerate: async (alertKey: string) => {
    set(s => ({ regenerating: { ...s.regenerating, [alertKey]: true } }));
    try {
      const response = await apiClient.post<AlertRecommendation>('/ai/recommendations/regenerate', {
        alertKey,
      });
      set(s => ({
        byKey: { ...s.byKey, [response.data.alertKey]: response.data },
        regenerating: { ...s.regenerating, [alertKey]: false },
      }));
    } catch (e: any) {
      console.error(e);
      set(s => ({
        regenerating: { ...s.regenerating, [alertKey]: false },
        error: e?.message ?? 'Error al regenerar recomendación',
      }));
    }
  },

  reset: () => set({ byKey: {}, loading: false, regenerating: {}, error: null }),
}));
