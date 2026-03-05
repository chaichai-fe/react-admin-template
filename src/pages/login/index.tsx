import { Form, Input, Button, message } from 'antd';
import { UserOutlined, LockOutlined } from '@ant-design/icons';
import { useState } from 'react';
import type { LoginParams } from '@/types/auth';
import { useAuth } from '@/hooks/useAuth';

const ACCOUNTS = [
  { label: '超级管理员', username: 'admin', password: 'admin123', color: 'bg-indigo-500' },
  { label: '普通管理员', username: 'editor', password: 'editor123', color: 'bg-violet-500' },
  { label: '访客', username: 'guest', password: 'guest123', color: 'bg-slate-500' },
];

export default function LoginPage() {
  const { login } = useAuth();
  const [loading, setLoading] = useState(false);
  const [form] = Form.useForm<LoginParams>();

  const onFinish = async (values: LoginParams) => {
    setLoading(true);
    try {
      await login(values);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : '登录失败';
      message.error(msg);
    } finally {
      setLoading(false);
    }
  };

  const quickFill = (username: string, password: string) => {
    form.setFieldsValue({ username, password });
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 relative overflow-hidden">
      {/* Decorative blobs */}
      <div className="absolute -top-40 -left-40 w-96 h-96 bg-white/10 rounded-full blur-3xl" />
      <div className="absolute -bottom-40 -right-40 w-96 h-96 bg-white/10 rounded-full blur-3xl" />
      <div className="absolute top-1/4 right-1/4 w-64 h-64 bg-pink-400/20 rounded-full blur-2xl" />

      <div className="relative z-10 w-full max-w-md mx-4">
        {/* Logo section */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-white/20 backdrop-blur-sm rounded-2xl mb-4 shadow-lg">
            <span className="text-white text-2xl font-bold">RA</span>
          </div>
          <h1 className="text-3xl font-bold text-white tracking-tight">React Admin</h1>
          <p className="text-white/70 mt-1 text-sm">企业级中后台管理模板</p>
        </div>

        {/* Login card */}
        <div className="bg-white/95 backdrop-blur-xl rounded-2xl shadow-2xl p-8 border border-white/20">
          <Form form={form} onFinish={onFinish} size="large" autoComplete="off">
            <Form.Item name="username" rules={[{ required: true, message: '请输入用户名' }]}>
              <Input
                prefix={<UserOutlined className="text-gray-400" />}
                placeholder="用户名"
                className="!rounded-lg"
              />
            </Form.Item>
            <Form.Item name="password" rules={[{ required: true, message: '请输入密码' }]}>
              <Input.Password
                prefix={<LockOutlined className="text-gray-400" />}
                placeholder="密码"
                className="!rounded-lg"
              />
            </Form.Item>
            <Form.Item className="!mb-4">
              <Button
                type="primary"
                htmlType="submit"
                loading={loading}
                block
                className="!h-11 !rounded-lg !font-semibold !text-base !bg-indigo-600 hover:!bg-indigo-700 !border-none !shadow-lg !shadow-indigo-500/25"
              >
                登录
              </Button>
            </Form.Item>
          </Form>

          <div className="border-t border-gray-100 pt-4">
            <p className="text-xs text-gray-400 mb-3">快捷登录体验不同角色权限：</p>
            <div className="flex gap-2">
              {ACCOUNTS.map((acc) => (
                <button
                  key={acc.username}
                  onClick={() => quickFill(acc.username, acc.password)}
                  className={`flex-1 ${acc.color} text-white text-xs py-2 px-3 rounded-lg hover:opacity-90 transition-opacity cursor-pointer font-medium shadow-sm`}
                >
                  {acc.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <p className="text-center text-white/50 text-xs mt-6">
          Vite + React 19 + TypeScript + Ant Design
        </p>
      </div>
    </div>
  );
}
