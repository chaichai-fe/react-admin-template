import type { ReactNode } from 'react';
import { usePermission } from '@/hooks/usePermission';

interface AuthWrapperProps {
  permission: string | string[];
  fallback?: ReactNode;
  mode?: 'any' | 'all';
  children: ReactNode;
}

export default function AuthWrapper({
  permission,
  fallback = null,
  mode = 'any',
  children,
}: AuthWrapperProps) {
  const { hasPermission, hasAnyPermission, hasAllPermissions } = usePermission();

  const codes = Array.isArray(permission) ? permission : [permission];

  let authorized: boolean;
  if (codes.length === 1) {
    authorized = hasPermission(codes[0]);
  } else {
    authorized = mode === 'all' ? hasAllPermissions(codes) : hasAnyPermission(codes);
  }

  return authorized ? <>{children}</> : <>{fallback}</>;
}
