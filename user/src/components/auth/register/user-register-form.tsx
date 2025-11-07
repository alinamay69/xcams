import { formatMessage, FormatTranslation } from '@components/translation/FormatTranslation';
import { getResponseError } from '@lib/utils';
import { authService, utilsService } from '@services/index';
import {
  Alert, Button, Checkbox, DatePicker, Form, Input, message,
  Select
} from 'antd';
import moment from 'moment';
import Link from 'next/link';
import { useRouter } from 'next/router';
import React, { createRef, useEffect, useState } from 'react';
import { ReCAPTCHA } from 'react-google-recaptcha';
import Recaptcha from 'src/components/common/recaptcha';

type IProps = {
  googleReCaptchaEnabled?: boolean;
  googleReCaptchaSiteKey?: string;
};

function UserRegisterFrom({
  googleReCaptchaEnabled = false,
  googleReCaptchaSiteKey = ''
}: IProps) {
  const reCAPTCHARef = createRef<ReCAPTCHA>();
  const [reCAPTCHAError, setreCAPTCHAError] = useState('');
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
          setreCAPTCHAError('Please verify that you are not a robot.');
          return;
        }

        reCAPTCHARef.current.reset();
        setreCAPTCHAError('');
      }

      if (!data.agreeTermOfUse) {
        message.error('Should accept and agree to the Terms and Conditions & Privacy Policy');
        return;
      }

      setSubmitting(true);
      const resp = await authService.userRegister({
        ...data,
        dateOfBirth: moment(data.dateOfBirth).toDate(),
        recaptchaValue
      });
      message.success(resp.data?.message || 'Registered successfully, please wait for our admin approval');
      setSubmitting(false);
      router.push('/auth/login/user');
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
      name="performerRegisterForm"
      initialValues={{ country: undefined }}
    >
      <h1><FormatTranslation id="common:memberRegister" /></h1>
      <Form.Item
        name="firstName"
        rules={[
          {
            required: true,
            message: `${formatMessage('errInputFirstName')}!`
          },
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
            required: true,
            message: `${formatMessage('errInputLastName')}!`
          },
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
        name="dateOfBirth"
        rules={[
          {
            required: true,
            message: `${formatMessage('errInputBirth')}!`
          },
          {
            validator: (rule, value) => {
              if (!value) return Promise.resolve();
              const years = moment().diff(value, 'years');
              if (years >= 18) {
                return Promise.resolve();
              }
              message.error(formatMessage('err18'));
              return null;
            }
          }
        ]}
      >
        <DatePicker placeholder={formatMessage('dateOfBirth')} />
      </Form.Item>
      <Form.Item name="gender">
        <Select placeholder={formatMessage('gender')}>
          <Select.Option value="male" key="male">
            <FormatTranslation id="common:male" />
          </Select.Option>
          <Select.Option value="female" key="female">
            <FormatTranslation id="common:female" />
          </Select.Option>
          {/* <Select.Option value="transgender" key="transgender">
            <FormatTranslation id="common:transgender" />
          </Select.Option> */}
        </Select>
      </Form.Item>
      <Form.Item
        name="email"
        rules={[
          {
            required: true,
            message: `${formatMessage('errEmailNotValid')}!`
          },
          {
            type: 'email',
            message: `${formatMessage('errPleaseInputEmail')}!`
          }
        ]}
      >
        <Input placeholder={formatMessage('email')} />
      </Form.Item>
      <Form.Item
        name="phone"
        rules={[
          { min: 9 },
          { max: 14 },
          {
            pattern: /^[0-9\b\\+ ]+$/,
            message: 'The phone number is not in the correct format'
          }
        ]}
      >
        <Input placeholder="Phone Number" />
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
      {error && (
        <Alert
          description={getResponseError(error)}
          type="error"
          message={formatMessage('error')}
        />
      )}
      {googleReCaptchaEnabled
        && (
          <Form.Item>
            <Recaptcha
              ref={reCAPTCHARef}
              googleReCaptchaEnabled={googleReCaptchaEnabled}
              googleReCaptchaSiteKey={googleReCaptchaSiteKey}
              error={reCAPTCHAError}
            />
          </Form.Item>
        )}
      <Form.Item
        name="agreeTermOfUse"
        valuePropName="checked"
        rules={[
          {
            validator: (_, value) => (value
              ? Promise.resolve()
              : Promise.reject(
                new Error(
                  `${formatMessage('shouldAcceptTermsAndPolicy')}!`
                )
              ))
          }
        ]}
      >
        <Checkbox>
          <FormatTranslation id="common:iAcceptAndAgreeToThe" />
          {' '}
          <Link href="/page/terms-and-conditions">
            <a target="_blank"><FormatTranslation id="common:termsAndConditions" /></a>
          </Link>
          {' '}
          &
          {' '}
          <Link href="/page/privacy-policy">
            <a target="_blank"><FormatTranslation id="common:privacyPolicy" /></a>
          </Link>
        </Checkbox>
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
        <FormatTranslation id="common:areYouAMember" />
        {' '}
        <Link href="/auth/login/user">
          <a><FormatTranslation id="common:login" /></a>
        </Link>
      </Form.Item>
      <Form.Item>
        <FormatTranslation id="common:areYouAModel" />
        {' '}
        <Link href="/auth/register/performer">
          <a><FormatTranslation id="common:signupNow" /></a>
        </Link>
      </Form.Item>
    </Form>
  );
}

export default UserRegisterFrom;
