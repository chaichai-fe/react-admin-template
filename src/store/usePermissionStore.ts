import { create } from 'zustand';
import type { MenuItem } from '@/types/auth';

interface PermissionState {
  permissions: string[];
  menus: MenuItem[];
  setPermissions: (permissions: string[]) => void;
  setMenus: (menus: MenuItem[]) => void;
  hasPermission: (code: string) => boolean;
  hasAnyPermission: (codes: string[]) => boolean;
  hasAllPermissions: (codes: string[]) => boolean;
  reset: () => void;
}

export const usePermissionStore = create<PermissionState>()((set, get) => ({
  permissions: [],
  menus: [],
  setPermissions: (permissions) => set({ permissions }),
  setMenus: (menus) => set({ menus }),
  hasPermission: (code) => get().permissions.includes(code),
  hasAnyPermission: (codes) => codes.some((code) => get().permissions.includes(code)),
  hasAllPermissions: (codes) => codes.every((code) => get().permissions.includes(code)),
  reset: () => set({ permissions: [], menus: [] }),
}));
