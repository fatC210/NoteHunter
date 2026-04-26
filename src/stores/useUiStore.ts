import { create } from 'zustand';
import { createId } from '../utils/helpers';

interface ToastMessage {
  id: string;
  message: string;
}

interface UiStore {
  loadingMessage?: string;
  toasts: ToastMessage[];
  setLoadingMessage: (message?: string) => void;
  pushToast: (message: string) => void;
  removeToast: (id: string) => void;
}

export const useUiStore = create<UiStore>((set) => ({
  loadingMessage: undefined,
  toasts: [],
  setLoadingMessage: (message) => set({ loadingMessage: message }),
  pushToast: (message) =>
    set((state) => ({
      toasts: [...state.toasts, { id: createId('toast'), message }],
    })),
  removeToast: (id) =>
    set((state) => ({
      toasts: state.toasts.filter((toast) => toast.id !== id),
    })),
}));
