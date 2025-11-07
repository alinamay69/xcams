import { formatMessage, FormatTranslation } from '@components/translation/FormatTranslation';
import { Button, Form, Input } from 'antd';

interface P {
  onFinish: (v) => void;
  submiting?: boolean;
}

const formItemLayout = {
  labelCol: {
    xs: {
      span: 24
    },
    sm: {
      span: 12
    }
  },
  wrapperCol: {
    xs: {
      span: 24
    },
    sm: {
      span: 12
    }
  }
};

function PasswordChange({ onFinish, submiting = false }: P) {
  return (
    <Form layout="vertical" onFinish={onFinish} {...formItemLayout}>
      <Form.Item
        name="prePassword"
        label={<FormatTranslation id="common:oldPassword" />}
        rules={[
          {
            required: true,
            message: `${formatMessage('errInputYourOldPass')}!`
          },
          {
            min: 6,
            max: 14,
            message: `6-14 ${formatMessage('characters')}`
          }
        ]}
        hasFeedback
      >
        <Input.Password placeholder={formatMessage('oldPassword')} />
      </Form.Item>
      <Form.Item
        name="password"
        label={<FormatTranslation id="common:newPassword" />}
        rules={[
          {
            required: true,
            message: `${formatMessage('errPleaseInputPass')}!`
          },
          {
            min: 6,
            max: 14,
            message: `6-14 ${formatMessage('characters')}`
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
        label={<FormatTranslation id="common:retypePassword" />}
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
      <Form.Item>
        <Button
          type="primary"
          htmlType="submit"
          loading={submiting}
          disabled={submiting}
          className="btn-submit"
        >
          <FormatTranslation id="common:saveChanges" />
        </Button>
      </Form.Item>
    </Form>
  );
}

export default PasswordChange;
