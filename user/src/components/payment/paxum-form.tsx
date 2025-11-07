import FormInputItem from '@components/common/base/input-item-list';
import { formatMessage, FormatTranslation } from '@components/translation/FormatTranslation';
import { Button, Form, Input } from 'antd';
import { FormItemProps } from 'antd/lib/form/FormItem';
import { useEffect } from 'react';
import { IPerformerPaxum } from 'src/interfaces';
import { formItemLayout, tailFormItemLayout } from 'src/lib';

const leftFormItem: FormItemProps[] = [
  {
    name: 'paxumName',
    rules: [{ required: true, message: formatMessage('errNameRequired') }],
    label: formatMessage('name'),
    children: <Input />
  },
  {
    name: 'paxumEmail',
    rules: [
      { required: true, message: formatMessage('errEmailRequired') },
      { type: 'email', message: formatMessage('errMustBeEmail') }
    ],
    label: formatMessage('email'),
    children: <Input type="email" />
  },
  {
    name: 'paxumAdditionalInformation',
    rules: [{ required: true, message: formatMessage('errNameRequired') }],
    label: formatMessage('additionalInformation'),
    children: <Input />
  }
];

const initFormValue: IPerformerPaxum = {
  paxumName: '',
  paxumEmail: '',
  paxumAdditionalInformation: ''
};

interface IProps {
  onFinish(data): Function;
  loading: boolean;
  paymentInformation: any;
}

export function PaxumSettingForm({ onFinish, paymentInformation, loading }: IProps) {
  const [form] = Form.useForm();
  useEffect(() => {
    form.setFieldsValue(paymentInformation);
  }, [paymentInformation]);
  return (
    <Form
      {...formItemLayout}
      form={form}
      layout="vertical"
      onFinish={onFinish}
      name="paxumSettingForm"
      className="performerEditForm"
      initialValues={{ ...initFormValue }}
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
