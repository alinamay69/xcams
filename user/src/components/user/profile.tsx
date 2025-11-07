import './profile.module.less';

import { EditOutlined, QuestionCircleOutlined, UploadOutlined } from '@ant-design/icons';
import { formatMessage, FormatTranslation } from '@components/translation/FormatTranslation';
import { beforeAvatarUpload } from '@lib/file';
import {
  Button,
  Col,
  DatePicker,
  Form,
  Input,
  message,
  Row,
  Select,
  Switch,
  Tooltip,
  Upload
} from 'antd';
import cookie from 'js-cookie';
import moment from 'moment';
import React from 'react';
import { ICountry, IUser } from 'src/interfaces';
import { TOKEN } from 'src/services/api-request';

interface IProps extends IUser {
  countries: ICountry[];
  onFinish(data: any): Function;
  onChangeAvatar(data: any): Function;
  avatarUploading: boolean;
  uploadAvatarUrl: string;
  uploadedAvatar: string;
  loading: boolean;
}

const formItemLayout = {
  labelCol: {
    xs: {
      span: 24
    },
    sm: {
      span: 4
    }
  },
  wrapperCol: {
    xs: {
      span: 24
    },
    sm: {
      span: 16
    }
  }
};

const tailFormItemLayout = {
  wrapperCol: {
    xs: {
      span: 24,
      offset: 0
    },
    sm: {
      span: 16,
      offset: 0
    }
  }
};

function UserProfile({
  username,
  firstName,
  lastName,
  gender,
  onFinish,
  countries,
  email,
  country,
  phone,
  city,
  state,
  dateOfBirth,
  onChangeAvatar,
  uploadAvatarUrl,
  uploadedAvatar,
  avatarUploading,
  avatar,
  loading,
  enableGhostMode,
  deliveryAddress,
  postalCode
}: IProps) {
  const [form] = Form.useForm();
  const uploadButton = (
    <Button
      type="dashed"
      loading={avatarUploading}
      disabled={avatarUploading}
      icon={<UploadOutlined />}
    >
      <FormatTranslation id="common:upload" />
    </Button>
  );
  return (
    <Form
      {...formItemLayout}
      form={form}
      onFinish={onFinish}
      name="performerRegisterForm"
      className="performerRegisterForm"
      initialValues={{
        dateOfBirth: moment(dateOfBirth),
        country,
        firstName,
        lastName,
        gender,
        email,
        avatar,
        username,
        phone,
        city,
        state,
        enableGhostMode,
        deliveryAddress,
        postalCode
      }}
      layout="vertical"
    >
      <Row gutter={25}>
        <Col sm={12} xs={24}>
          <Form.Item
            name="username"
            label={formatMessage('username')}
          >
            <Input disabled />
          </Form.Item>
          <Form.Item name="gender" label={formatMessage('sex')}>
            <Select>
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
            name="firstName"
            label={formatMessage('firstName')}
            rules={[
              {
                pattern: /^[a-zA-Z0-9 ]*$/,
                message: formatMessage('alphanumeric')
              },
              {
                whitespace: true,
                message: `${formatMessage('errInputFirstName')}!`
              },
              {
                required: true,
                message: `${formatMessage('errInputFirstName')}!`
              }
            ]}
          >
            <Input placeholder={formatMessage('firstName')} />
          </Form.Item>
          <Form.Item
            name="lastName"
            label={formatMessage('lastName')}
            rules={[
              {
                pattern: /^[a-zA-Z0-9 ]*$/,
                message: formatMessage('alphanumeric')
              },
              {
                whitespace: true,
                message: `${formatMessage('errInputLastName')}!`
              },
              {
                required: true,
                message: `${formatMessage('errInputLastName')}!`
              }
            ]}
          >
            <Input placeholder={formatMessage('lastName')} />
          </Form.Item>
          <Form.Item
            name="phone"
            label={formatMessage('phoneNumber')}
            rules={[
              { min: 9 },
              { max: 14 },
              {
                pattern: /^[0-9\b\\+ ]+$/,
                message: formatMessage('errPhoneNumberNotCorrect')
              }
            ]}
          >
            <Input placeholder={formatMessage('phoneNumber')} />
          </Form.Item>
          <Form.Item
            name="enableGhostMode"
            label={(
              <>
                Ghost Mode
                &nbsp;
                <Tooltip title="In ghost mode, your display name will be 'Anonymous'"><QuestionCircleOutlined /></Tooltip>
              </>
            )}
            valuePropName="checked"
          >
            <Switch checkedChildren="On" unCheckedChildren="Off" />
          </Form.Item>
        </Col>
        <Col sm={12} xs={24}>
          <Form.Item
            name="email"
            label={formatMessage('email')}
            rules={[
              {
                required: false
              },
              {
                type: 'email',
                message: `${formatMessage('errPleaseInputEmail')}!`
              }
            ]}
          >
            <Input disabled placeholder="email@example.com" />
          </Form.Item>
          <Form.Item
            name="dateOfBirth"
            label={formatMessage('dateOfBirth')}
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
            <DatePicker style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item
            name="country"
            label={formatMessage('country')}
            rules={[{ required: true, message: `${formatMessage('errInputYourCountry')}!` }]}
          >
            <Select showSearch>
              {countries.length > 0
                && countries.map((c) => (
                  <Select.Option value={c.name} key={c.code}>
                    {c.name}
                  </Select.Option>
                ))}
            </Select>
          </Form.Item>
          <Form.Item name="state" label={formatMessage('state')}>
            <Input placeholder="State Name" />
          </Form.Item>
          <Form.Item name="city" label={formatMessage('city')}>
            <Input placeholder={formatMessage('city')} />
          </Form.Item>
          <Form.Item name="deliveryAddress" label={formatMessage('deliveryAddress')}>
            <Input placeholder={formatMessage('enterYourAddress')} />
          </Form.Item>
          <Form.Item name="postalCode" label={formatMessage('postalCode')}>
            <Input placeholder={formatMessage('enterYourPostalCode')} />
          </Form.Item>
          <Form.Item
            label={formatMessage('profileAvatar')}
          // valuePropName="fileList"
          >
            <Upload
              onChange={onChangeAvatar}
              accept="image/*"
              action={uploadAvatarUrl}
              headers={{
                Authorization: typeof window !== 'undefined' ? cookie.get(TOKEN) : ''
              }}
              name="avatar"
              showUploadList={false}
              beforeUpload={beforeAvatarUpload}
            >
              {avatar || uploadedAvatar ? (
                <div style={{ height: 60, width: 60, position: 'relative' }}>
                  <img
                    src={uploadedAvatar || avatar}
                    style={{ height: 60, width: 60, borderRadius: 30 }}
                    alt=""
                  />
                  <EditOutlined className="edit-icon" />
                </div>
              ) : (
                uploadButton
              )}
            </Upload>
            <div><FormatTranslation id="common:imageSize" /></div>
          </Form.Item>
        </Col>
      </Row>
      <Form.Item {...tailFormItemLayout}>
        <Button
          type="primary"
          htmlType="submit"
          disabled={loading}
          loading={loading}
        >
          <FormatTranslation id="common:saveChanges" />
        </Button>
      </Form.Item>
    </Form>
  );
}

export default UserProfile;
