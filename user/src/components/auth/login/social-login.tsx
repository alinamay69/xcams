import { FacebookFilled, GoogleOutlined, TwitterOutlined } from '@ant-design/icons';
import { Button, Space } from 'antd';
import cookie from 'js-cookie';
import { signIn } from 'next-auth/react';
import { useSelector } from 'react-redux';

import s from './social-login.module.less';

interface Props {
  source: string;
}

export default function SocialLogin({ source = 'user' }: Props) {
  const googleLoginEnabled = useSelector((state: any) => state.settings.googleLoginEnabled);
  const twitterLoginEnabled = useSelector((state: any) => state.settings.twitterLoginEnabled);
  const facebookLoginEnabled = useSelector((state: any) => state.settings.facebookLoginEnabled);

  return (
    <Space direction="vertical">
      <Button
        hidden={!googleLoginEnabled}
        block
        onClick={() => {
          cookie.set('nextauth', JSON.stringify({ provider: 'google', source }));
          signIn('google');
        }}
        className={s.google}
      >
        <GoogleOutlined />
        {' '}
        SIGN IN WITH GOOGLE
      </Button>
      <Button
        block
        hidden={!facebookLoginEnabled}
        onClick={() => {
          cookie.set('nextauth', JSON.stringify({ provider: 'facebook', source }));
          signIn('facebook');
        }}
        className={s.google}
      >
        <FacebookFilled />
        {' '}
        SIGN IN WITH FACEBOOK
      </Button>
      <Button
        block
        hidden={!twitterLoginEnabled}
        onClick={() => {
          cookie.set('nextauth', JSON.stringify({ provider: 'twitter', source }));
          signIn('twitter');
        }}
        className={s.google}
      >
        <TwitterOutlined />
        {' '}
        SIGN IN WITH TWITTER
      </Button>
    </Space>
  );
}
