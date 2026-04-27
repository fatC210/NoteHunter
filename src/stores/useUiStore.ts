import { create } from 'zustand';
import { createId } from '../utils/helpers';

interface ToastMessage {
  id: string;
  message: string;
}

interface LoadingState {
  message: string;
  fullscreen: boolean;
}

interface UiStore {
  loadingState?: LoadingState;
  toasts: ToastMessage[];
  setLoadingMessage: (message?: string, options?: { fullscreen?: boolean }) => void;
  pushToast: (message: string) => void;
  removeToast: (id: string) => void;
}

export const useUiStore = create<UiStore>((set) => ({
  loadingState: undefined,
  toasts: [],
  setLoadingMessage: (message, options) =>
    set({
      loadingState: message
        ? {
            message,
            fullscreen: Boolean(options?.fullscreen),
          }
        : undefined,
    }),
  pushToast: (message) =>
    set((state) => ({
      toasts: [...state.toasts, { id: createId('toast'), message }],
    })),
  removeToast: (id) =>
    set((state) => ({
      toasts: state.toasts.filter((toast) => toast.id !== id),
    })),
}));
