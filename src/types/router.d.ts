import type { ReactNode } from 'react';

declare namespace AppRouter {
  interface RouteMeta {
    title: string;
    icon?: string;
    hidden?: boolean;
  }

  interface RouteItem {
    path: string;
    element?: ReactNode;
    permission?: string;
    children?: RouteItem[];
    meta?: RouteMeta;
  }
}
