import { appConfig } from '@/config/app';

export type StorageType = 'localStorage' | 'cookie';

function setCookie(key: string, value: string, days = 7) {
  const expires = new Date(Date.now() + days * 864e5).toUTCString();
  document.cookie = `${encodeURIComponent(key)}=${encodeURIComponent(value)};expires=${expires};path=/`;
}

function getCookie(key: string): string | null {
  const match = document.cookie
    .split('; ')
    .find((row) => row.startsWith(`${encodeURIComponent(key)}=`));
  return match ? decodeURIComponent(match.split('=')[1]) : null;
}

function removeCookie(key: string) {
  document.cookie = `${encodeURIComponent(key)}=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/`;
}

export const storage = {
  get(key: string): string | null {
    return appConfig.storageType === 'cookie' ? getCookie(key) : localStorage.getItem(key);
  },

  set(key: string, value: string) {
    if (appConfig.storageType === 'cookie') {
      setCookie(key, value);
    } else {
      localStorage.setItem(key, value);
    }
  },

  remove(key: string) {
    if (appConfig.storageType === 'cookie') {
      removeCookie(key);
    } else {
      localStorage.removeItem(key);
    }
  },
};
