import './performer.module.less';

import Countries from '@components/common/base/select/countries';
import { formatMessage, FormatTranslation } from '@components/translation/FormatTranslation';
import {
  Button, Col,
  Form, Input, Row
} from 'antd';
import React from 'react';
import { ICountry, IPerformer } from 'src/interfaces';

interface IProps extends IPerformer {
  onFinish(data: any): Function;
  countries: ICountry[];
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
  firstName,
  lastName,
  onFinish,
  email,
  country,
  phone,
  city,
  loading,
  address,
  zipcode,
  state,
  countries
}: IProps) {
  const [form] = Form.useForm();

  return (
    <Form
      {...formItemLayout}
      form={form}
      onFinish={onFinish}
      name="contactSettingForm"
      className="performerEditForm"
      initialValues={{
        country,
        firstName,
        lastName,
        email,
        phone,
        city,
        address,
        zipcode,
        state
      }}
      layout="vertical"
    >
      <Row gutter={25}>
        <Col sm={12} xs={24}>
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
            name="country"
            label={formatMessage('country')}
            rules={[{ required: true, message: `${formatMessage('errInputYourCountry')}!` }]}
          >
            <Countries defaultValue={country} countries={countries} />
          </Form.Item>
          <Form.Item name="state" label={formatMessage('stateName')}>
            <Input placeholder={formatMessage('samplestate')} />
          </Form.Item>
          <Form.Item name="city" label={formatMessage('city')}>
            <Input placeholder={formatMessage('samplecity')} />
          </Form.Item>
        </Col>
        <Col sm={12} xs={24}>
          <Form.Item name="zipcode" label="Zip">
            <Input placeholder="012345-678" />
          </Form.Item>
          <Form.Item name="address" label="Address">
            <Input placeholder="Address" />
          </Form.Item>
          <Form.Item
            name="email"
            label={formatMessage('email')}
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
            <Input placeholder="email@example.com" />
          </Form.Item>
          <Form.Item
            name="phone"
            label={formatMessage('mobilePhone')}
            rules={[
              {
                min: 8,
                max: 14,
                message: `8-14 ${formatMessage('digits')}`
              }
            ]}
          >
            <Input placeholder="+18000 0000" />
          </Form.Item>
        </Col>
      </Row>
      <Form.Item {...tailFormItemLayout}>
        <Button type="primary" htmlType="submit" disabled={loading} loading={loading}>
          <FormatTranslation id="common:saveChanges" />
        </Button>
      </Form.Item>
    </Form>
  );
}

export default UserProfile;
