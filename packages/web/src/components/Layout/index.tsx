import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Layout } from 'antd';
import SiderMenu from './SiderMenu';
import HeaderBar from './HeaderBar';

const { Content } = Layout;

export default function AdminLayout() {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <Layout className="min-h-screen">
      <SiderMenu collapsed={collapsed} />
      <Layout className="bg-slate-50">
        <HeaderBar collapsed={collapsed} onToggle={() => setCollapsed(!collapsed)} />
        <Content className="m-4 lg:m-6">
          <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6 min-h-[calc(100vh-120px)]">
            <Outlet />
          </div>
        </Content>
      </Layout>
    </Layout>
  );
}
