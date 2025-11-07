import { formatMessage, FormatTranslation } from '@components/translation/FormatTranslation';
import { getResponseError } from '@lib/utils';
import { hideTwoFactorAuthenticatonPopup, performerlogin, resetLoginData } from '@redux/auth/actions';
import { authService } from '@services/auth.service';
import {
  Alert, Button, Checkbox, Form, Input, message,
  Space
} from 'antd';
import Link from 'next/link';
import { useRouter } from 'next/router';
import {
  createRef, useEffect, useRef, useState
} from 'react';
import { ReCAPTCHA } from 'react-google-recaptcha';
import {
  connect, ConnectedProps, useDispatch, useSelector
} from 'react-redux';
import Recaptcha from 'src/components/common/recaptcha';
import { ILogin } from 'src/interfaces';

import { TwoFactorAuthenticationPopup } from '../two-factor-authentication-popup';
import FormFooterLogin from './footer-login-form';
import styles from './performer-login-form.module.less';
// import SocialLogin from './social-login';

const FormItem = Form.Item;

type IProps = {
  googleReCaptchaEnabled?: boolean;
  googleReCaptchaSiteKey?: string;
};

const mapStates = (state: any) => ({
  userLogin: state.auth.userLogin
});

const mapDispatch = {
  dispatchLogin: performerlogin,
  resetLogin: resetLoginData
};

const connector = connect(mapStates, mapDispatch);

type PropsFromRedux = ConnectedProps<typeof connector>;

function PerformerLoginForm({
  dispatchLogin,
  resetLogin,
  userLogin,
  googleReCaptchaEnabled = false,
  googleReCaptchaSiteKey = ''
}: IProps & PropsFromRedux) {
  const reCAPTCHARef = createRef<ReCAPTCHA>();
  const [reCAPTCHAError, setreCAPTCHAError] = useState('');
  const remember = useRef<boolean>(false);
  const [credentials, setCredentials] = useState({});
  const [form] = Form.useForm();
  const router = useRouter();

  const loginHandler = (values: ILogin) => {
    dispatchLogin(values);
    setCredentials(values);
  };
  const requireTwoFactorAuthentication = useSelector((state: any) => state.auth.twoFactorAuthentication);
  const dispatch = useDispatch();
  const onPressEnter = async () => {
    form.submit();
  };

  const verify2FA = (token: string) => {
    dispatchLogin({ ...credentials, token });
    hideTwoFactorAuthenticatonPopup();
    return false;
  };

  const onFinish = async (data: any) => {
    try {
      let recaptchaValue = null;
      if (googleReCaptchaEnabled) {
        recaptchaValue = reCAPTCHARef.current.getValue();
        if (!recaptchaValue) {
          setreCAPTCHAError(formatMessage('errVerifyNotRobot'));
          return;
        }

        reCAPTCHARef.current.reset();
        setreCAPTCHAError('');
      }

      loginHandler({
        ...data,
        remember: remember.current,
        recaptchaValue
      });
    } catch (e) {
      if (googleReCaptchaEnabled) {
        reCAPTCHARef.current.reset();
      }
      const err = await Promise.resolve(e);
      message.error(getResponseError(err));
    }
  };

  const {
    requesting,
    error,
    success
  } = userLogin;

  useEffect(() => () => {
    resetLogin();
  }, []);

  useEffect(() => {
    if (error && googleReCaptchaEnabled) {
      reCAPTCHARef.current.reset();
    }
  }, [error]);

  const handleOnCancel = () => {
    authService.removeRequestorId();
    dispatch(hideTwoFactorAuthenticatonPopup());
  };

  return (
    <>
      <Form layout="vertical" onFinish={onFinish}>
        <div className={styles.headerFormContainer}>
          <h1>
            <FormatTranslation id="common:modelSignIn" />
          </h1>
          <Button
            type="primary"
            className="btn-register-performer"
            onClick={() => router.push('/auth/register/performer')}
          >
            Register as a Performer
          </Button>
        </div>
        <FormItem
          hasFeedback
          label={<FormatTranslation id="common:usernameOrEmail" />}
          name="username"
          rules={[
            {
              required: true,
              message: <FormatTranslation id="common:errPlsInputEmailOrUsername" />
            }
          ]}
        >
          <Input onPressEnter={onPressEnter} placeholder={formatMessage('usernameOrEmail')} />
        </FormItem>
        <FormItem
          hasFeedback
          label={(
            <Space>
              <span><FormatTranslation id="common:password" /></span>
            </Space>
          )}
          className="input-password"
          name="password"
          rules={[
            { required: true, message: formatMessage('errPleaseInputPass') },
            {
              min: 6,
              max: 14,
              message: `6-14 ${formatMessage('characters')}`
            }
          ]}
        >
          <Input.Password
            onPressEnter={onPressEnter}
            placeholder={formatMessage('password')}
          />
        </FormItem>
        {googleReCaptchaEnabled
          && (
            <FormItem>
              <Recaptcha
                ref={reCAPTCHARef}
                googleReCaptchaEnabled={googleReCaptchaEnabled}
                googleReCaptchaSiteKey={googleReCaptchaSiteKey}
                error={reCAPTCHAError}
              />
            </FormItem>
          )}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            width: '100%',
            margin: '15px 0'
          }}
        >
          <Checkbox
            onChange={(e) => {
              remember.current = e.target.checked;
            }}
          >
            <FormatTranslation id="common:rememberMe" />
          </Checkbox>
          <Link href="/auth/forgot-password">
            <a>
              <FormatTranslation id="common:forgotPassword" />
              {' '}
              ?
            </a>
          </Link>
        </div>
        {(error || success) && (
          <FormItem>
            {error && (
              <Alert
                message={<FormatTranslation id="common:error" />}
                description={
                  error.message && error.message === 'ACCOUNT_INACTIVE'
                    ? formatMessage('errAccountDeactived')
                    : getResponseError(error)
                }
                type="error"
                showIcon
              />
            )}
            {success && (
              <Alert
                message={<FormatTranslation id="common:successLogin" />}
                type="success"
                description={`${formatMessage('redirecting')}...`}
              />
            )}
          </FormItem>
        )}
        <FormItem className="row-button-auth">
          <Button
            type="primary"
            htmlType="submit"
            disabled={requesting}
            loading={requesting}
          >
            <FormatTranslation id="common:signin" />
          </Button>
        </FormItem>
        <Form.Item>
          {/* <SocialLogin source="performer" /> */}
        </Form.Item>
        <FormFooterLogin
          account="performer"
        />
      </Form>
      <TwoFactorAuthenticationPopup beforeVerify={verify2FA} visible={requireTwoFactorAuthentication} onCancel={handleOnCancel} />
    </>
  );
}

export default connector(PerformerLoginForm);
