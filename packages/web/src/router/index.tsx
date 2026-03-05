import { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Spin } from 'antd';
import AuthRoute from './AuthRoute';
import { routes, type AppRoute } from './routes';
import AdminLayout from '@/components/Layout';

const LazyLogin = lazy(() => import('@/pages/login'));
const Forbidden = lazy(() => import('@/pages/exception/403'));
const NotFound = lazy(() => import('@/pages/exception/404'));

function renderRoutes(routeList: AppRoute[]) {
  return routeList.map((route) => {
    if (route.children?.length) {
      return (
        <Route key={route.path} path={route.path}>
          {renderRoutes(route.children)}
        </Route>
      );
    }

    return (
      <Route
        key={route.path}
        path={route.path}
        element={<AuthRoute permission={route.permission}>{route.element}</AuthRoute>}
      />
    );
  });
}

const fallback = (
  <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
    <Spin size="large" />
  </div>
);

export default function AppRouter() {
  return (
    <BrowserRouter>
      <Suspense fallback={fallback}>
        <Routes>
          <Route path="/login" element={<LazyLogin />} />
          <Route path="/403" element={<Forbidden />} />
          <Route path="/404" element={<NotFound />} />
          <Route
            path="/"
            element={
              <AuthRoute>
                <AdminLayout />
              </AuthRoute>
            }
          >
            <Route index element={<Navigate to="/dashboard" replace />} />
            {renderRoutes(routes)}
          </Route>
          <Route path="*" element={<Navigate to="/404" replace />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}
