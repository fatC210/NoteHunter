import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { DEFAULT_KEY_BINDINGS, STORAGE_KEYS } from '../constants';
import type { Language, SettingsState, ThemeId } from '../types';

interface SettingsActions {
  setTheme: (theme: ThemeId) => void;
  setLanguage: (language: Language) => void;
  setVolume: (key: 'masterVolume' | 'musicVolume' | 'sfxVolume', value: number) => void;
  setApiKey: (apiKey: string) => void;
  setApiKeyStatus: (
    status: SettingsState['apiKeyStatus'],
    message?: string,
  ) => void;
  setKeyBinding: (bindingKey: string, index: number, code: string) => void;
  resetBindings: () => void;
  resetAll: () => void;
}

const initialState: SettingsState = {
  theme: 'dark-neon',
  language: 'en-US',
  masterVolume: 0.85,
  sfxVolume: 1,
  musicVolume: 0.75,
  apiKey: '',
  apiKeyStatus: 'idle',
  apiKeyMessage: undefined,
  keyBindings: { ...DEFAULT_KEY_BINDINGS },
};

export const useSettingsStore = create<SettingsState & SettingsActions>()(
  persist(
    (set) => ({
      ...initialState,
      setTheme: (theme) => set({ theme }),
      setLanguage: (language) => set({ language }),
      setVolume: (key, value) => set({ [key]: value } as Pick<SettingsState, typeof key>),
      setApiKey: (apiKey) =>
        set({
          apiKey,
          apiKeyStatus: apiKey.trim() ? 'idle' : initialState.apiKeyStatus,
          apiKeyMessage: undefined,
        }),
      setApiKeyStatus: (status, message) =>
        set({ apiKeyStatus: status, apiKeyMessage: message }),
      setKeyBinding: (bindingKey, index, code) =>
        set((state) => {
          const current = [...(state.keyBindings[bindingKey] ?? [])];
          current[index] = code;
          return {
            keyBindings: {
              ...state.keyBindings,
              [bindingKey]: current,
            },
          };
        }),
      resetBindings: () => set({ keyBindings: { ...DEFAULT_KEY_BINDINGS } }),
      resetAll: () => set({ ...initialState, keyBindings: { ...DEFAULT_KEY_BINDINGS } }),
    }),
    {
      name: STORAGE_KEYS.settings,
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        theme: state.theme,
        language: state.language,
        masterVolume: state.masterVolume,
        sfxVolume: state.sfxVolume,
        musicVolume: state.musicVolume,
        apiKey: state.apiKey,
        apiKeyStatus: state.apiKeyStatus,
        apiKeyMessage: state.apiKeyMessage,
        keyBindings: state.keyBindings,
      }),
    },
  ),
);
