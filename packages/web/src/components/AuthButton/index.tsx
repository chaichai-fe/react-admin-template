import { Button, Tooltip, type ButtonProps } from 'antd';
import { usePermission } from '@/hooks/usePermission';

type Strategy = 'hidden' | 'disabled';

interface AuthButtonProps extends ButtonProps {
  permission: string;
  strategy?: Strategy;
}

export default function AuthButton({
  permission,
  strategy = 'hidden',
  children,
  ...rest
}: AuthButtonProps) {
  const { hasPermission } = usePermission();

  if (!hasPermission(permission)) {
    if (strategy === 'hidden') return null;
    return (
      <Tooltip title="暂无权限">
        <Button {...rest} disabled>
          {children}
        </Button>
      </Tooltip>
    );
  }

  return <Button {...rest}>{children}</Button>;
}
