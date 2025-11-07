/* eslint-disable react/jsx-closing-tag-location */
import FormInputItem from '@components/common/base/input-item-list';
import { formatMessage, FormatTranslation } from '@components/translation/FormatTranslation';
import {
  Button, Checkbox,
  Form, Input
} from 'antd';
import { FormItemProps } from 'antd/lib/form/FormItem';
import React from 'react';
import { formItemLayout, tailFormItemLayout } from 'src/lib';

const leftFormItem: FormItemProps[] = [
  // {
  //   name: 'suspendReason',
  //   rules: [
  //     { required: true, message: 'The suspension reason is required' },
  //     { max: 250, message: 'Max 250 words' }
  //   ],
  //   label: 'Suspension Reason',
  //   children: <Input.TextArea />
  // },
  {
    name: 'password',
    rules: [{ required: true, message: `${formatMessage('errPassRequired')}!` }],
    label: formatMessage('enterYourPass'),
    children: <Input.Password placeholder={formatMessage('password')} />
  },
  {
    name: 'confirmation',
    valuePropName: 'checked',
    rules: [{ required: true, message: `${formatMessage('errConfirmationRequired')}!` }],
    children: <Checkbox>
      <FormatTranslation id="common:iSuspendMyAccount" />
      {' '}
      .
    </Checkbox>
  }
];

interface IProps {
  onFinish(data): Function;
  loading: boolean;
}

export default function disableAccount({ loading, onFinish }: IProps) {
  const [form] = Form.useForm();

  return (
    <Form
      {...formItemLayout}
      form={form}
      layout="vertical"
      onFinish={onFinish.bind(this)}
      name="disableAccountForm"
      className="performerEditForm"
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
