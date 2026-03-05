import { Button, Result } from 'antd';
import { useNavigate } from 'react-router-dom';

export default function NotFound() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100">
      <div className="bg-white rounded-2xl shadow-lg p-8 max-w-md w-full mx-4">
        <Result
          status="404"
          title={<span className="text-3xl font-bold text-slate-800">404</span>}
          subTitle={<span className="text-slate-500">抱歉，您访问的页面不存在</span>}
          extra={
            <Button
              type="primary"
              onClick={() => navigate('/dashboard')}
              className="!rounded-lg !h-10 !px-8 !bg-indigo-600 hover:!bg-indigo-700 !border-none"
            >
              返回首页
            </Button>
          }
        />
      </div>
    </div>
  );
}
