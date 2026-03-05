import { create } from 'zustand';
import { persist, createJSONStorage, type StateStorage } from 'zustand/middleware';
import type { UserInfo } from '@/types/auth';
import { storage } from '@/utils/storage';

const TOKEN_KEY = 'auth-token';

const zustandStorage: StateStorage = {
  getItem: (name) => storage.get(name),
  setItem: (name, value) => storage.set(name, value),
  removeItem: (name) => storage.remove(name),
};

interface AuthState {
  token: string | null;
  userInfo: UserInfo | null;
  setToken: (token: string) => void;
  setUserInfo: (info: UserInfo) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      token: null,
      userInfo: null,
      setToken: (token) => {
        storage.set(TOKEN_KEY, token);
        set({ token });
      },
      setUserInfo: (userInfo) => set({ userInfo }),
      logout: () => {
        storage.remove(TOKEN_KEY);
        set({ token: null, userInfo: null });
      },
    }),
    {
      name: 'auth-storage',
      storage: createJSONStorage(() => zustandStorage),
      partialize: (state) => ({ token: state.token, userInfo: state.userInfo }) as AuthState,
    },
  ),
);
