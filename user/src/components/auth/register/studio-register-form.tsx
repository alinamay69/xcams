import { UploadOutlined } from '@ant-design/icons';
import { formatMessage, FormatTranslation } from '@components/translation/FormatTranslation';
import { getResponseError } from '@lib/utils';
import { authService, utilsService } from '@services/index';
import {
  Alert, Button, Form, Input, message,
  Select, Upload
} from 'antd';
import Link from 'next/link';
import { useRouter } from 'next/router';
import React, { createRef, useEffect, useState } from 'react';
import { ReCAPTCHA } from 'react-google-recaptcha';
import Recaptcha from 'src/components/common/recaptcha';

type IProps = {
  googleReCaptchaEnabled?: boolean;
  googleReCaptchaSiteKey?: string;
};

function StudioRegisterForm({
  googleReCaptchaEnabled = false,
  googleReCaptchaSiteKey = ''
}: IProps) {
  const reCAPTCHARef = createRef<ReCAPTCHA>();
  const [reCAPTCHAError, setreCAPTCHAError] = useState('');
  const [documentVerification, setDocumentVerification] = React.useState('');
  const [submitting, setSubmitting] = useState(false);
  const [countries, setCoutries] = useState([]);
  const [error, setError] = useState(null);
  const [form] = Form.useForm();
  const router = useRouter();

  const loadCountries = async () => {
    const resp = await utilsService.countriesList();
    setCoutries(resp.data);
  };

  const onFinish = async (data) => {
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

      setSubmitting(true);
      const resp = await authService.studioRegister({
        ...data,
        recaptchaValue
      });
      message.success(resp.data?.message || formatMessage('successRegistered'));
      setSubmitting(false);
      router.push('/studio/login');
    } catch (e) {
      if (googleReCaptchaEnabled) {
        reCAPTCHARef.current.reset();
      }
      const err = await Promise.resolve(e);
      setError(getResponseError(err));
      setSubmitting(false);
    }
  };

  useEffect(() => {
    loadCountries();
  }, []);

  return (
    <Form
      layout="vertical"
      form={form}
      onFinish={onFinish}
      name="studioRegisterForm"
      initialValues={{
        country: undefined,
        gender: 'male'
      }}
    >
      <h1><FormatTranslation id="common:studioRegister" /></h1>
      <Form.Item
        name="firstName"
        rules={[
          {
            pattern: /^[a-zA-Z0-9 ]*$/,
            message: formatMessage('alphanumeric')
          },
          {
            whitespace: true,
            message: `${formatMessage('errInputFirstName')}!`
          }
        ]}
      >
        <Input placeholder={formatMessage('firstName')} />
      </Form.Item>
      <Form.Item
        name="lastName"
        rules={[
          {
            pattern: /^[a-zA-Z0-9 ]*$/,
            message: formatMessage('alphanumeric')
          },
          {
            whitespace: true,
            message: `${formatMessage('errInputLastName')}!`
          }
        ]}
      >
        <Input placeholder={formatMessage('lastName')} />
      </Form.Item>
      <Form.Item
        name="name"
        rules={[
          {
            required: true,
            message: `${formatMessage('errInputYourStudioName')}!`
          },
          {
            pattern: /^[a-zA-Z0-9 ]*$/,
            message: formatMessage('alphanumeric')
          },
          {
            whitespace: true,
            message: `${formatMessage('errInputYourStudioName')}!`
          }
        ]}
      >
        <Input placeholder={formatMessage('studioName')} />
      </Form.Item>
      <Form.Item
        name="username"
        rules={[
          {
            required: true,
            message: `${formatMessage('errUsernameRequired')}!`
          },
          {
            pattern: /^[a-zA-Z0-9]*$/,
            message: `${formatMessage('errNotAllowSpecialChar')}!`
          }
        ]}
      >
        <Input placeholder={formatMessage('username')} />
      </Form.Item>
      <Form.Item
        name="email"
        rules={[
          {
            type: 'email',
            message: `${formatMessage('errEmailNotValid')}!`
          },
          {
            required: true,
            message: `${formatMessage('errPleaseInputEmail')}!`
          }
        ]}
      >
        <Input placeholder={formatMessage('email')} />
      </Form.Item>
      <Form.Item
        name="password"
        rules={[
          {
            required: true,
            message: `${formatMessage('errPleaseInputPass')}!`
          },
          {
            min: 6,
            max: 14,
            message: `${formatMessage('errPassShouldManyChar')}!`
          }
        ]}
        hasFeedback
      >
        <Input.Password placeholder={formatMessage('password')} />
      </Form.Item>
      <Form.Item
        name="confirm"
        dependencies={['password']}
        hasFeedback
        rules={[
          {
            required: true,
            message: `${formatMessage('errConfirmPass')}!`
          },
          ({ getFieldValue }) => ({
            validator(rule, value) {
              if (!value || getFieldValue('password') === value) {
                return Promise.resolve();
              }

              return Promise.reject(
                new Error(`${formatMessage('errPassNotMatch')}!`)
              );
            }
          })
        ]}
      >
        <Input.Password placeholder={formatMessage('confirmPassword')} />
      </Form.Item>
      <Form.Item
        name="country"
        rules={[{ required: true, message: `${formatMessage('errInputYourCountry')}!` }]}
      >
        <Select showSearch placeholder={formatMessage('country')}>
          {countries.map((country) => (
            <Select.Option value={country.name} key={country.code}>
              {country.name}
            </Select.Option>
          ))}
        </Select>
      </Form.Item>
      <Form.Item
        name="documentVerification"
        help={<FormatTranslation id="common:pleaseUploadYourPassportID" />}
        rules={[
          {
            required: true,
            message: `${formatMessage('errDocumentRequired')}!`
          }
        ]}
      >
        <Upload
          showUploadList={false}
          customRequest={() => true}
          fileList={[]}
          onChange={(files) => setDocumentVerification(files.file.name)}
        >
          <Button>
            <UploadOutlined />
            {' '}
            <FormatTranslation id="common:uploadDocumentForVerification" />
          </Button>
          {documentVerification && (
            <span className="file-name">{documentVerification}</span>
          )}
        </Upload>
      </Form.Item>
      {error && (
        <Form.Item>
          <Alert
            description={getResponseError(error)}
            type="error"
            message={formatMessage('error')}
          />
        </Form.Item>
      )}
      <Form.Item>
        <Recaptcha
          ref={reCAPTCHARef}
          googleReCaptchaEnabled={googleReCaptchaEnabled}
          googleReCaptchaSiteKey={googleReCaptchaSiteKey}
          error={reCAPTCHAError}
        />
      </Form.Item>
      <Form.Item>
        <Button
          type="primary"
          htmlType="submit"
          loading={submitting}
          disabled={submitting}
          className="btn-submit"
        >
          <FormatTranslation id="common:registerNewAccount" />
        </Button>
      </Form.Item>
      <Form.Item>
        <FormatTranslation id="common:wantToBeAMember" />
        <Link href="/auth/register/user">
          <a><FormatTranslation id="common:signupNow" /></a>
        </Link>
      </Form.Item>
      <Form.Item>
        <FormatTranslation id="common:areYouAModel" />
        {' '}
        <Link href="/auth/login/performer">
          <a><FormatTranslation id="common:login" /></a>
        </Link>
      </Form.Item>
      <Form.Item>
        <FormatTranslation id="common:areYouAStudio" />
        <Link href="/studio/login">
          <a><FormatTranslation id="common:loginHere" /></a>
        </Link>
      </Form.Item>
    </Form>
  );
}

export default StudioRegisterForm;
