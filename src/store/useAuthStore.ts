import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface AuthState {
  token: string | null;
  userInfo: Auth.UserInfo | null;
  setToken: (token: string) => void;
  setUserInfo: (info: Auth.UserInfo) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      token: null,
      userInfo: null,
      setToken: (token) => {
        localStorage.setItem('auth-token', token);
        set({ token });
      },
      setUserInfo: (userInfo) => set({ userInfo }),
      logout: () => {
        localStorage.removeItem('auth-token');
        set({ token: null, userInfo: null });
      },
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({ token: state.token, userInfo: state.userInfo }),
    },
  ),
);
