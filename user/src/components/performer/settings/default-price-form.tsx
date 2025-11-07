import FormInputItem from '@components/common/base/input-item-list';
import { formatMessage, FormatTranslation } from '@components/translation/FormatTranslation';
import {
  Button, Form, InputNumber
} from 'antd';
import { FormItemProps } from 'antd/lib/form/FormItem';
import React from 'react';
import { IPerformer } from 'src/interfaces';
import { formItemLayout, tailFormItemLayout } from 'src/lib';

const leftFormItem: FormItemProps[] = [
  {
    name: 'privateCallPrice',
    rules: [
      {
        validator: (_, value) => new Promise((resolve, reject) => {
          if (parseInt(value, 10) > 0) {
            resolve(null);
          } else {
            reject(new Error(`${formatMessage('errPriceMustGreater')}!`));
          }
        })
      }
    ],
    label: formatMessage('privateCallTokensPerMinute'),
    children: <InputNumber type="number" />
  },
  {
    name: 'groupCallPrice',
    rules: [
      {
        validator: (_, value) => new Promise((resolve, reject) => {
          if (parseInt(value, 10) > 0) {
            resolve(null);
          } else {
            reject(new Error(`${formatMessage('errPriceMustGreater')}!`));
          }
        })
      }
    ],
    label: formatMessage('groupCallTokensPerMinute'),
    children: <InputNumber type="number" />
  },
  {
    name: 'tokenPerMessage',
    rules: [
      {
        validator: (_, value) => new Promise((resolve, reject) => {
          if (parseInt(value, 10) > 0) return resolve(null);
          return reject(new Error('The price must be greater than 0!'));
        })
      }
    ],
    label: 'Token for each message',
    children: <InputNumber type="number" />
  }
];

const initFormValue = {
  privateCallPrice: 0,
  groupCallPrice: 0,
  tokenPerMessage: 0
};

interface IProps extends IPerformer {
  onFinish(data): Function;
  loading: boolean;
}

export default function defaultPrice({
  onFinish,
  privateCallPrice,
  groupCallPrice,
  loading,
  tokenPerMessage
}: IProps) {
  const [form] = Form.useForm();
  return (
    <Form
      {...formItemLayout}
      form={form}
      layout="vertical"
      onFinish={onFinish}
      name="defaultPriceForm"
      className="performerEditForm"
      initialValues={{ ...initFormValue, privateCallPrice, groupCallPrice, tokenPerMessage }}
    >
      <FormInputItem fields={leftFormItem} />
      <Form.Item {...tailFormItemLayout}>
        <Button type="primary" htmlType="submit" loading={loading}>
          <FormatTranslation id="common:saveChange" />
        </Button>
      </Form.Item>
    </Form>
  );
}
