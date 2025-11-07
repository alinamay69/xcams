/* eslint-disable no-template-curly-in-string */
import { settingService } from '@services/setting.service';
import {
  Button, Col, Form, Input, InputNumber, message,
  Row, Switch
} from 'antd';
import { useForm } from 'antd/lib/form/Form';
import React, { useEffect, useState } from 'react';
import { IPerformer } from 'src/interfaces';

const layout = {
  labelCol: { span: 24 },
  wrapperCol: { span: 24 }
};
const { Item } = Form;

type IProps = {
  user: IPerformer;
  onFinish: (v: any) => void;
  updating: boolean;
}

function SnapchatSubscriptionForm({
  user, updating, onFinish
}: IProps) {
  const [form] = useForm();

  const [minPrice, setMinPrice] = useState(1);

  useEffect(() => {
    form.setFieldsValue({
      snapchatId: user && user.snapchatId,
      monthlySnapchatSubscription: (user && user.monthlySnapchatSubscription) || 0,
      snapchatSubscriptionStatus: user && user.snapchatSubscriptionStatus
    });
  }, [user]);

  const getMinPrice = async () => {
    try {
      const settings = await settingService.valueByKeys(['minPriceSnapchatSubscription']);
      setMinPrice(settings.data.minPriceSnapchatSubscription || 1);
    } catch (e) {
      message.error(e);
    }
  };

  useEffect(() => {
    getMinPrice();
  }, []);

  return (
    <Form
      {...layout}
      name="nest-messages"
      onFinish={onFinish}
      form={form}
      labelAlign="left"
      className="account-form"
    >
      <Row>
        <Col xl={12} md={12} xs={12}>
          <Item
            name="snapchatId"
            label="Snapchat Id"
            rules={[{ required: true }, { message: 'Please input your snapchat Id' }]}
          >
            <Input placeholder="Input Snapchat Id" style={{ width: '100%' }} />
          </Item>
        </Col>
        <Col xl={12} md={12} xs={12}>
          <Item
            name="monthlySnapchatSubscription"
            label="Monthly Snapchat Subscription Price"
            rules={[{
              validator: (_, value) => {
                if (typeof value === 'number' && value >= minPrice) {
                  return Promise.resolve();
                }
                if (typeof value === 'number' && value < minPrice) {
                  return Promise.reject(new Error(`Min price is ${minPrice}`));
                }

                return Promise.reject(new Error('Please input an interger number!'));
              }
            }]}
          >
            <InputNumber type="number" placeholder="Input Monthly Snapchat Subscription" style={{ width: '100%' }} />
          </Item>
        </Col>
        <Col>
          <Item
            name="snapchatSubscriptionStatus"
            label="Turn on/off the snapchat subscription"
            valuePropName="checked"
          >
            <Switch
              checkedChildren="Enable"
              unCheckedChildren="Disable"
            />
          </Item>
        </Col>
      </Row>
      <Item className="text-center">
        <Button
          type="primary"
          htmlType="submit"
          loading={updating}
        >
          Submit
        </Button>
      </Item>
    </Form>
  );
}

export default SnapchatSubscriptionForm;
