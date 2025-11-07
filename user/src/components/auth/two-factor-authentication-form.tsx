import { IUser } from '@interfaces/user';
import { getResponseError } from '@lib/utils';
import { currentUserSelector } from '@redux/selectors';
import { authService } from '@services/auth.service';
import { performerService } from '@services/perfomer.service';
import { userService } from '@services/user.service';
import { Button, message } from 'antd';
import { useState } from 'react';
import { useSelector } from 'react-redux';

import { TwoFactorAuthenticationPopup } from './two-factor-authentication-popup';

export function TwoFactorAuthenticationForm() {
  const authUser = useSelector((state) => currentUserSelector(state)) as IUser;

  const [twoFactorAuthenticationEnabled, setTwoFactorAuthenticationEnabled] = useState(authUser?.twoFactorAuthenticationEnabled);
  const [visible2FA, setVisible2FA] = useState(false);

  const onOK = async () => {
    try {
      if (authUser?.isPerformer) {
        await performerService.updateMe({ twoFactorAuthenticationEnabled: true });
      } else {
        await userService.updateMe({ twoFactorAuthenticationEnabled: true });
      }

      setTwoFactorAuthenticationEnabled(true);
      message.success('Enabled successfully');
    } catch (e) {
      const error = await Promise.resolve(e);
      message.error(getResponseError(error));
    }
  };

  const disable = async () => {
    if (!twoFactorAuthenticationEnabled) return;

    try {
      authService.setUpRequestorIdFor2FAVerification(authUser._id);
      await authService.generate2FA();
      setVisible2FA(true);
    } catch (e) {
      const error = await Promise.resolve(e);
      message.error(getResponseError(error));
    }
  };

  // should call api disable 2FA
  const onDisable = async () => {
    try {
      if (authUser?.isPerformer) {
        await performerService.updateMe({ twoFactorAuthenticationEnabled: false });
      } else {
        await userService.updateMe({ twoFactorAuthenticationEnabled: false });
      }

      setTwoFactorAuthenticationEnabled(false);
      message.success('Disabled successfully');
    } catch (e) {
      const error = await Promise.resolve(e);
      message.error(getResponseError(error));
    } finally {
      setVisible2FA(false);
    }
  };

  const handleOnCancel = () => {
    authService.removeRequestorId();
    setVisible2FA(false);
  };

  return (
    <div>
      {twoFactorAuthenticationEnabled ? (
        <Button type="primary" className="secondary" onClick={disable}>
          Disable Two Factor Authentication
        </Button>
      ) : (
        <Button type="primary" className="primary" onClick={onOK}>
          Enable Two Factor Authentication
        </Button>
      )}
      <TwoFactorAuthenticationPopup
        visible={visible2FA}
        onCancel={handleOnCancel}
        onFinish={onDisable}
      />
    </div>
  );
}
