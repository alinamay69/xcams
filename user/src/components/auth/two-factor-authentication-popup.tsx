/* eslint-disable react/require-default-props */
import { getResponseError } from '@lib/utils';
import { authService } from '@services/auth.service';
import { Button, message, Modal } from 'antd';
import { useRef, useState } from 'react';
import AuthCode from 'react-auth-code-input';

import s from './two-factor-authentication-popup.module.less';

interface Props {
  visible: boolean;
  beforeVerify?: (token?: string) => boolean;
  onFinish?: (token?: string) => void;
  onCancel?: () => void;
}

export function TwoFactorAuthenticationPopup({
  visible, onCancel = null, onFinish = null, beforeVerify = () => true
}: Props) {
  const [value, setValue] = useState('');
  const ref = useRef<any>();

  const handleOnChange = (res: string) => {
    setValue(res);
  };

  const verify = async () => {
    try {
      if (typeof beforeVerify === 'function') {
        const ok = beforeVerify(value);
        if (ok) await authService.verify2FA(value);
        if (!ok) return;
      }

      typeof onFinish === 'function' && onFinish(value);
    } catch (e) {
      const error = await Promise.resolve(e);
      message.error(getResponseError(error));
    } finally {
      setValue('');
      ref.current && ref.current.clear();
    }
  };

  const resend = async () => {
    try {
      await authService.generate2FA();
      message.success('New 2FA code sent to your email');
    } catch (e) {
      const error = await Promise.resolve(e);
      message.error(getResponseError(error));
    }
  };

  return (
    <Modal visible={visible} width={550} centered footer={null} title={null} closable={false}>
      <div className={s['auth-code-input-container']}>
        <h1>
          Two-Factor
          <br />
          {' '}
          Authentication
        </h1>
        <AuthCode
          onChange={handleOnChange}
          isPassword={false}
          autoFocus={false}
          ref={ref}
          allowedCharacters="numeric"
        />
        <Button type="primary" onClick={verify}>Verify</Button>
        <Button type="primary" onClick={resend}>Resend</Button>
      </div>
      <div>
        <Button onClick={onCancel}>Cancel</Button>
      </div>
    </Modal>
  );
}
