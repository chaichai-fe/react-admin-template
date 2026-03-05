declare namespace Auth {
  interface LoginParams {
    username: string;
    password: string;
  }

  interface LoginResult {
    token: string;
    userInfo: UserInfo;
  }

  interface UserInfo {
    id: string;
    username: string;
    nickname: string;
    avatar?: string;
    role: string;
  }

  interface MenuItem {
    key: string;
    label: string;
    icon?: string;
    path?: string;
    children?: MenuItem[];
  }
}
