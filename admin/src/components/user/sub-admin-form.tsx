import {
  Button, Col, Form, Input,
  Row, Select
} from 'antd';
import { IUser } from 'src/interfaces';

const layout = {
  labelCol: { span: 24 },
  wrapperCol: { span: 24 }
};

const validateMessages = {
  required: 'This field is required!',
  types: {
    email: 'Not a valid email!',
    number: 'Not a valid number!'
  },
  number: {
    // eslint-disable-next-line no-template-curly-in-string
    range: 'Must be between ${min} and ${max}'
  }
};

  type IProps = {
    onFinish: Function;
    user?: IUser;
    updating?: boolean;
  }

export function SubAdminForm({
  onFinish,
  user = undefined,
  updating = false
}: IProps) {
  return (
    <Form
      {...layout}
      name="nest-messages"
      onFinish={onFinish.bind(this)}
      validateMessages={validateMessages}
      initialValues={
          user || {
            status: 'active'
          }
        }
    >
      <Row>
        <Col xs={12} md={12}>
          <Form.Item
            name="username"
            label="Username"
            rules={[{ required: true }, {
              pattern: /^[a-zA-Z0-9]+$/g,
              message: 'Username must contain only alphanumeric characters'
            }, { min: 3 }]}
          >
            <Input placeholder="Unique, lowercase alphanumeric characters" />
          </Form.Item>
        </Col>
        <Col xs={12} md={12}>
          <Form.Item name="email" label="Email" rules={[{ type: 'email', required: true }]}>
            <Input />
          </Form.Item>
        </Col>
        {!user && [
          <Col md={12} xs={24} key="password">
            <Form.Item
              label="Password"
              name="password"
              rules={[
                { required: true, message: 'Please input your password!' },
                {
                  min: 8,
                  message: 'Password must have minimum 8 characters'
                }
              ]}
            >
              <Input.Password placeholder="Password" />
            </Form.Item>
          </Col>,
          <Col md={12} xs={24} key="confirmPasswrod">
            <Form.Item
              label="Confirm Password"
              name="confirmPasswrod"
              validateTrigger={['onChange', 'onBlur']}
              dependencies={['password']}
              hasFeedback
              rules={[
                {
                  required: true,
                  message: 'Please confirm your password!'
                },
                ({ getFieldValue }) => ({
                  validator(rule, value) {
                    if (!value || getFieldValue('password') === value) {
                      return Promise.resolve();
                    }
                    // eslint-disable-next-line prefer-promise-reject-errors
                    return Promise.reject('Passwords do not match together!');
                  }
                })
              ]}
            >
              <Input.Password placeholder="Confirm password" />
            </Form.Item>
          </Col>
        ]}
        <Col xs={12} md={12}>
          <Form.Item name="status" label="Status">
            <Select>
              <Select.Option key="active" value="active">
                Active
              </Select.Option>
              <Select.Option key="inactive" value="inactive">
                Inactive
              </Select.Option>
            </Select>
          </Form.Item>
        </Col>
      </Row>
      <Form.Item className="text-center">
        <Button type="primary" htmlType="submit" loading={updating}>
          Submit
        </Button>
      </Form.Item>
    </Form>
  );
}
