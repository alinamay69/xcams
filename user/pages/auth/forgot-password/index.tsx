import {
  Button, Form, Input, message, Select
} from 'antd';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import useTranslation from 'next-translate/useTranslation';
import { useState } from 'react';
import { connect, useSelector } from 'react-redux';
import { IForgotPasswordFormData } from 'src/interfaces';
import { getResponseError } from 'src/lib/utils';
import { authService } from 'src/services/auth.service';

import style from './forgot-password.module.less';

const PageTitle = dynamic(() => import('@components/common/page-title'));
const FormRegisterPlaceHolder = dynamic(() => import('@components/common/layout').then((res) => res.FormRegisterPlaceHolder));

const mapStates = (state) => ({
  placeholderLoginUrl: state.ui.placeholderLoginUrl
});

const connector = connect(mapStates);

function ForgotPasswordPage() {
  const [loading, setLoading] = useState(false);
  const placeholderLoginUrl = useSelector((state: any) => state.ui.placeholderLoginUrl);
  const { t } = useTranslation();

  const onFinish = async (data: IForgotPasswordFormData) => {
    try {
      setLoading(true);
      await authService.forgotPassword(data.email, data.type);
      message.success(t('common:haveBeenSentPassword'));
      setLoading(false);
    } catch (e) {
      const err = await Promise.resolve(e);
      message.error(getResponseError(err));
      setLoading(false);
    }
  };

  return (
    <div className={style['register-page']}>
      <PageTitle title={t('common:forgotPassword')} />
      <div className="form-register-container">
        <Form
          onFinish={onFinish}
          layout="vertical"
          initialValues={{ type: 'user' }}
        >
          <h1>{t('common:forgotPassword')}</h1>
          <Form.Item
            label={t('common:type')}
            name="type"
            key="type"
            rules={[{ required: true }]}
          >
            <Select>
              <Select.Option value="user" key="user">
                {t('common:user')}
              </Select.Option>
              <Select.Option value="performer" key="performer">
                {t('common:model')}
              </Select.Option>
              <Select.Option value="studio" key="studio">
                {t('common:studio')}
              </Select.Option>
            </Select>
          </Form.Item>
          <Form.Item
            name="email"
            key="email"
            label={t('common:email')}
            rules={[
              { type: 'email', message: `${t('common:errEmailNotValid')}!` },
              { required: true, message: `${t('common:errPleaseInputEmail')}!` }
            ]}
          >
            <Input type="email" placeholder="abc@example.com" />
          </Form.Item>
          <Form.Item>
            <Button
              type="primary"
              disabled={loading}
              loading={loading}
              htmlType="submit"
            >
              {t('common:submit')}
            </Button>
          </Form.Item>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              width: '100%',
              margin: '15px 0'
            }}
          >
            <Link href="/auth/resend-verification-email">
              <a>{t('common:resendEmailVerification')}</a>
            </Link>
            <Link href="/auth/login/user">
              <a>{t('common:login')}</a>
            </Link>
          </div>
        </Form>
      </div>
      <FormRegisterPlaceHolder placeholderLoginUrl={placeholderLoginUrl} />
    </div>
  );
}

ForgotPasswordPage.layout = 'auth';
ForgotPasswordPage.authenticate = false;

export default connector(ForgotPasswordPage);
