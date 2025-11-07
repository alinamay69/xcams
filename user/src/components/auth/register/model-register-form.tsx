import { UploadOutlined } from '@ant-design/icons';
import { formatMessage, FormatTranslation } from '@components/translation/FormatTranslation';
import { usernamePatternRule } from '@lib/rules';
import { getResponseError } from '@lib/utils';
import { authService, utilsService } from '@services/index';
import {
  Alert, Button, Checkbox, DatePicker, Divider, Form, Input, message,
  Select, Upload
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

function ModelRegisterForm({
  googleReCaptchaEnabled = false,
  googleReCaptchaSiteKey = ''
}: IProps) {
  const reCAPTCHARef = createRef<ReCAPTCHA>();
  const [reCAPTCHAError, setreCAPTCHAError] = useState('');
  const [idVerification, setIdVerification] = React.useState('');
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

      if (!data.agreeTermOfUse) {
        message.error(formatMessage('shouldAcceptTermsAndPolicy'));
        return;
      }

      setSubmitting(true);
      const resp = await authService.performersRegister({
        ...data,
        dateOfBirth: moment(data.dateOfBirth).toDate(),
        recaptchaValue
      });
      message.success(resp.data?.message || formatMessage('successRegistered'));
      setSubmitting(false);
      router.push('/auth/login/performer');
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
      initialValues={{ country: undefined, gender: 'female' }}
    >
      <h1>
        <FormatTranslation id="common:modelRegister" />
      </h1>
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
        name="username"
        rules={[
          {
            required: true,
            message: `${formatMessage('errUsernameRequired')}!`
          },
          usernamePatternRule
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
      <Form.Item
        name="documentVerification"
        help={<FormatTranslation id="common:pleaseUploadYourPassportID" />}
        // rules={[
        //   {
        //     required: true,
        //     message: `${formatMessage('errDocumentRequired')}!`
        //   }
        // ]}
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
            {/* <FormatTranslation id="common:uploadDocumentForVerification" /> */}
            <FormatTranslation id="common:uploadIDForVerification" />
          </Button>
          {documentVerification && (
            <span className="file-name">{documentVerification}</span>
          )}
        </Upload>
      </Form.Item>
      <Divider>OR</Divider>
      <Form.Item
        name="idVerification"
        help="Please upload your ID like passport or Driving license."
        // rules={[
        //   {
        //     required: true,
        //     message: `${formatMessage('errIDRequired')}!`
        //   }
        // ]}
      >
        <Upload
          showUploadList={false}
          customRequest={() => true}
          fileList={[]}
          onChange={(files) => setIdVerification(files.file.name)}
        >
          <Button>
            <UploadOutlined />
            {' '}
            <FormatTranslation id="common:uploadIDForVerification" />
          </Button>
          {idVerification && (
            <span className="file-name">{idVerification}</span>
          )}
        </Upload>
      </Form.Item>
      {/* {!idVerification && !documentVerification && (
        <div style={{ color: 'red', paddingBottom: '10px' }}>Please upload at least ID or document!</div>
      )} */}
      {error && (
        <Form.Item>
          <Alert
            description={getResponseError(error)}
            type="error"
            message={formatMessage('error')}
          />
        </Form.Item>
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
          disabled={submitting}
          loading={submitting}
          className="btn-submit"
        >
          <FormatTranslation id="common:registerNewAccount" />
        </Button>
      </Form.Item>
      <Form.Item>
        <FormatTranslation id="common:areYouAModel" />
        {' '}
        <Link href="/auth/login/performer">
          <a><FormatTranslation id="common:login" /></a>
        </Link>
      </Form.Item>
      <Form.Item>
        <FormatTranslation id="common:wantToBeAMember" />
        <Link href="/auth/register/user">
          <a><FormatTranslation id="common:signupNow" /></a>
        </Link>
      </Form.Item>
    </Form>
  );
}

export default ModelRegisterForm;
