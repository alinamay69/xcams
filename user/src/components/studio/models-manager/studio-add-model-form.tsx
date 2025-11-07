import { formatMessage, FormatTranslation } from '@components/translation/FormatTranslation';
import { getResponseError } from '@lib/utils';
import {
  Alert, Button, Form, Input, Select,
  Space
} from 'antd';
import Router from 'next/router';
import React from 'react';

interface IProps {
  loading: boolean;
  onFinish: Function;
  error: boolean;
  message: string;
}

function StudioAddModelForm({
  loading,
  error,
  message,
  onFinish
}: IProps) {
  const [form] = Form.useForm();
  return (
    <Form
      form={form}
      name="studioAddModelForm"
      onFinish={(data) => onFinish(data)}
      scrollToFirstError
      style={{ margin: 'auto', textAlign: 'center', maxWidth: '400px' }}
    >
      <Form.Item
        name="firstName"
        rules={[
          { required: true, message: `${formatMessage('errInputFirstName')}!` },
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
        <Input placeholder={formatMessage('modelFirstName')} />
      </Form.Item>
      <Form.Item
        name="lastName"
        rules={[
          { required: true, message: `${formatMessage('errInputLastName')}!` },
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
        <Input placeholder={formatMessage('modelLastName')} />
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
        <Input placeholder="E-mail" />
      </Form.Item>
      <Form.Item name="gender" rules={[{ required: true, message: `${formatMessage('errSelectGender')}!` }]}>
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

              return Promise.reject(new Error(
                `${formatMessage('errPassNotMatch')}!`
              ));
            }
          })
        ]}
      >
        <Input.Password placeholder={formatMessage('confirmPassword')} />
      </Form.Item>
      {error && (
        <Form.Item>
          <Alert
            description={getResponseError(message)}
            type="error"
            message={formatMessage('error')}
          />
        </Form.Item>
      )}
      <Form.Item style={{ textAlign: 'right' }}>
        <Space>
          <Button
            type="primary"
            onClick={() => Router.push('/studio/models')}
            className="btn-submit"
          >
            <FormatTranslation id="common:cancel" />
          </Button>
          <Button
            type="primary"
            htmlType="submit"
            loading={loading}
            disabled={loading}
            className="btn-submit"
          >
            <FormatTranslation id="common:create" />
          </Button>
        </Space>
      </Form.Item>
    </Form>
  );
}

export default StudioAddModelForm;
