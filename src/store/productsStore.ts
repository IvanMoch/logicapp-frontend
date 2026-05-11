import { create } from 'zustand';
import { apiClient } from '../api/client';

export interface Product {
  id: string;
  sku: string;
  name: string;
  category: string;
  description?: string;
  minStockLevel: number;
}

interface ProductsState {
  products: Product[];
  lowStockProducts: Product[];
  loading: boolean;
  error: string | null;
  fetchProducts: () => Promise<void>;
  fetchLowStock: () => Promise<void>;
  createProduct: (product: Omit<Product, 'id'>) => Promise<void>;
  deleteProduct: (id: string) => Promise<void>;
}

export const useProductsStore = create<ProductsState>((set, get) => ({
  products: [],
  lowStockProducts: [],
  loading: false,
  error: null,

  fetchProducts: async () => {
    set({ loading: true, error: null });
    try {
      const response = await apiClient.get('/products');
      set({ products: response.data, loading: false });
    } catch (err: any) {
      set({ error: err.message, loading: false });
    }
  },

  fetchLowStock: async () => {
    try {
      const response = await apiClient.get('/products/low-stock');
      set({ lowStockProducts: response.data });
    } catch (err: any) {
      console.error(err);
    }
  },

  createProduct: async (productData) => {
    set({ loading: true, error: null });
    try {
      await apiClient.post('/products', productData);
      await get().fetchProducts();
    } catch (err: any) {
      set({ error: err.message, loading: false });
      throw err;
    }
  },

  deleteProduct: async (id) => {
    try {
      await apiClient.delete(`/products/${id}`);
      await get().fetchProducts();
    } catch (err: any) {
      set({ error: err.message });
    }
  }
}));
