import { Card, Statistic } from 'antd';
import { TeamOutlined, SafetyOutlined, FileTextOutlined, RiseOutlined } from '@ant-design/icons';
import { useAuthStore } from '@/store/useAuthStore';
import { usePermissionStore } from '@/store/usePermissionStore';

const statCards = [
  {
    title: '用户总数',
    value: 1024,
    icon: <TeamOutlined />,
    color: 'from-indigo-500 to-indigo-600',
    iconBg: 'bg-indigo-100 text-indigo-600',
  },
  {
    title: '角色数',
    value: 5,
    icon: <SafetyOutlined />,
    color: 'from-emerald-500 to-emerald-600',
    iconBg: 'bg-emerald-100 text-emerald-600',
  },
  {
    title: '权限项',
    value: 0,
    icon: <FileTextOutlined />,
    color: 'from-amber-500 to-amber-600',
    iconBg: 'bg-amber-100 text-amber-600',
  },
  {
    title: '今日活跃',
    value: 256,
    icon: <RiseOutlined />,
    color: 'from-rose-500 to-rose-600',
    iconBg: 'bg-rose-100 text-rose-600',
  },
];

export default function DashboardPage() {
  const userInfo = useAuthStore((s) => s.userInfo);
  const permissions = usePermissionStore((s) => s.permissions);

  const cards = statCards.map((c) =>
    c.title === '权限项' ? { ...c, value: permissions.length } : c,
  );

  return (
    <div className="space-y-6">
      {/* Welcome banner */}
      <div className="bg-gradient-to-r from-indigo-500 to-purple-600 rounded-xl p-6 text-white">
        <h2 className="text-xl font-semibold mb-1">
          欢迎回来，{userInfo?.nickname ?? userInfo?.username ?? '用户'} 👋
        </h2>
        <p className="text-white/70 text-sm">
          当前角色：
          <span className="inline-block bg-white/20 rounded-full px-3 py-0.5 text-white text-xs font-medium ml-1">
            {userInfo?.role ?? '未知'}
          </span>
          <span className="ml-3">拥有 {permissions.length} 项权限</span>
        </p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((card) => (
          <Card
            key={card.title}
            className="!border-0 !shadow-sm hover:!shadow-md transition-shadow !rounded-xl overflow-hidden"
          >
            <div className="flex items-center gap-4">
              <div
                className={`w-12 h-12 rounded-xl ${card.iconBg} flex items-center justify-center text-xl`}
              >
                {card.icon}
              </div>
              <Statistic title={card.title} value={card.value} />
            </div>
          </Card>
        ))}
      </div>

      {/* Permission info card */}
      <Card
        className="!border-0 !shadow-sm !rounded-xl"
        title={
          <span className="flex items-center gap-2">
            <SafetyOutlined className="text-indigo-500" />
            权限控制说明
          </span>
        }
      >
        <div className="grid md:grid-cols-3 gap-4">
          <div className="bg-indigo-50 rounded-lg p-4 border border-indigo-100">
            <h4 className="font-semibold text-indigo-700 mb-2">🛡️ 路由权限</h4>
            <p className="text-sm text-gray-600 leading-relaxed">
              无权限的路由会被自动重定向到 403 页面，使用 AuthRoute 组件实现路由守卫。
            </p>
          </div>
          <div className="bg-emerald-50 rounded-lg p-4 border border-emerald-100">
            <h4 className="font-semibold text-emerald-700 mb-2">📦 组件权限</h4>
            <p className="text-sm text-gray-600 leading-relaxed">
              使用 AuthWrapper 组件包裹需要权限的 UI 区域，无权限时自动隐藏。
            </p>
          </div>
          <div className="bg-amber-50 rounded-lg p-4 border border-amber-100">
            <h4 className="font-semibold text-amber-700 mb-2">🔘 按钮权限</h4>
            <p className="text-sm text-gray-600 leading-relaxed">
              使用 AuthButton 组件控制按钮的可见或禁用状态，支持多种策略。
            </p>
          </div>
        </div>
        <p className="text-gray-400 text-sm mt-4">请使用不同角色的账号登录，体验权限控制效果。</p>
      </Card>
    </div>
  );
}
