import { useCallback } from 'react';
import { usePermissionStore } from '@/store/usePermissionStore';

export function usePermission() {
  const permissions = usePermissionStore((s) => s.permissions);

  const hasPermission = useCallback((code: string) => permissions.includes(code), [permissions]);

  const hasAnyPermission = useCallback(
    (codes: string[]) => codes.some((code) => permissions.includes(code)),
    [permissions],
  );

  const hasAllPermissions = useCallback(
    (codes: string[]) => codes.every((code) => permissions.includes(code)),
    [permissions],
  );

  return { permissions, hasPermission, hasAnyPermission, hasAllPermissions };
}
