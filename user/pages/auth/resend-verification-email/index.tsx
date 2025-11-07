import {
  Alert,
  Button, Form, Input, message, Select
} from 'antd';
import dynamic from 'next/dynamic';
import useTranslation from 'next-translate/useTranslation';
import { useEffect, useState } from 'react';
import { getResponseError, validateMessages } from 'src/lib';
import { authService, settingService } from 'src/services';

import style from './resend-verification.module.less';

const PageTitle = dynamic(() => import('@components/common/page-title'));
const FormRegisterPlaceHolder = dynamic(() => import('@components/common/layout').then((res) => res.FormRegisterPlaceHolder));
const Page = dynamic(() => import('@components/common/layout/page'));

function ResendVerificationEmail() {
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState({
    hasError: false,
    msg: ''
  });
  const [setting, setSetting] = useState<Record<string, any>>({});
  const { t } = useTranslation();

  const getSettingKeys = async () => {
    const metaSettings = await settingService.valueByKeys([
      'placeholderLoginUrl'
    ]);
    setSetting(metaSettings.data);
  };

  const submit = async (data) => {
    try {
      setError({
        hasError: false,
        msg: ''
      });
      setSubmitting(true);
      await authService.resendVerificationEmail(data);
      message.success(
        `${t('common:haveBeenSentEmailVerification')}!`
      );
      setSubmitting(false);
    } catch (e) {
      const err = await Promise.resolve(e);
      setError({
        hasError: true,
        msg: getResponseError(err)
      });
      setSubmitting(false);
    }
  };

  useEffect(() => {
    getSettingKeys();
  }, []);

  return (
    <Page className={`${style['register-page']} resend-verification-email-page`} inner>
      <PageTitle title={t('common:resendEmailVerification')} />
      <div className="form-register-container">
        <Form
          onFinish={submit}
          layout="vertical"
          validateMessages={validateMessages}
        >
          <h1>{t('common:resendEmailVerification')}</h1>
          <Form.Item
            name="email"
            rules={[
              { required: true, message: `${t('common:errPleaseInputEmail')}!` },
              { type: 'email', message: `${t('common:errEmailNotValid')}!` }
            ]}
          >
            <Input type="email" placeholder="E-mail" />
          </Form.Item>
          <Form.Item
            name="source"
            rules={[{ required: true }]}
          >
            <Select placeholder={`${t('common:youAre')}?`}>
              <Select.Option value="user" key="user">
                {t('common:user')}
              </Select.Option>
              <Select.Option value="performer" key="performer">
                { t('common:performer')}
              </Select.Option>
              <Select.Option value="studio" key="studio">
                {t('common:studio')}
              </Select.Option>
            </Select>
          </Form.Item>
          {error.hasError && (
            <Form.Item>
              <Alert
                showIcon
                type="error"
                description={error.msg}
                message="Error"
              />
            </Form.Item>
          )}
          <Form.Item>
            <Button
              type="primary"
              htmlType="submit"
              loading={submitting}
              disabled={submitting}
            >
              {t('common:submit')}
            </Button>
          </Form.Item>
        </Form>
      </div>
      <FormRegisterPlaceHolder placeholderLoginUrl={setting.placeholderLoginUrl} />
    </Page>
  );
}

ResendVerificationEmail.layout = 'auth';

export default ResendVerificationEmail;
