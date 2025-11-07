import FormInputItem from '@components/common/base/input-item-list';
import { formatMessage, FormatTranslation } from '@components/translation/FormatTranslation';
import {
  Button,
  Col, Form, Input, Radio, Row
} from 'antd';
import { FormItemProps } from 'antd/lib/form/FormItem';
import { useEffect } from 'react';
import { IPerformerDirectDeposit } from 'src/interfaces';
import { formItemLayout, tailFormItemLayout } from 'src/lib';

const { Group } = Radio;
const DIRECT_DEPOSIT_TYPE = [
  { key: 'credit', name: 'Credit' },
  { key: 'savings', name: 'Savings' }
];
const radioStyle = {
  display: 'block',
  height: '30px',
  lineHeight: '30px'
};
const leftFormItem: FormItemProps[] = [
  {
    name: 'depositFirstName',
    rules: [{ required: true, message: formatMessage('errFirstNameRequired') }],
    label: formatMessage('firstName'),
    children: <Input />
  },
  {
    name: 'depositLastName',
    rules: [{ required: true, message: formatMessage('errLastNameRequired') }],
    label: formatMessage('lastName'),
    children: <Input />
  },
  {
    name: 'accountingEmail',
    rules: [
      { required: true, message: formatMessage('errEmailRequired') },
      { type: 'email', message: formatMessage('errMustBeEmail') }
    ],
    label: formatMessage('accountEmail'),
    children: <Input type="email" />
  },
  {
    name: 'directBankName',
    rules: [{ required: true, message: formatMessage('errBankNameRequired') }],
    label: formatMessage('bankName'),
    children: <Input />
  },
  {
    name: 'accountType',
    rules: [{ required: true, message: formatMessage('errAccountTypeRequired') }],
    label: formatMessage('accountType'),
    children: (
      <Group>
        {DIRECT_DEPOSIT_TYPE.map((type) => (
          <Radio style={radioStyle} value={type.key} key={type.key}>
            {type.name}
          </Radio>
        ))}
      </Group>
    )
  }
];

const rightInputFrom: FormItemProps[] = [
  {
    name: 'accountNumber',
    rules: [{ required: true, message: formatMessage('errAccountNumberRequired') }],
    label: formatMessage('accountNumber'),
    children: <Input />
  },
  {
    name: 'routingNumber',
    rules: [{ required: true, message: formatMessage('errRoutingNumberRequired') }],
    label: formatMessage('routingNumber'),
    children: <Input />
  }
];

const initFormValue: IPerformerDirectDeposit = {
  depositFirstName: '',
  depositLastName: '',
  accountingEmail: '',
  directBankName: '',
  accountType: 'credit',
  accountNumber: '',
  routingNumber: ''
};

interface IProps {
  onFinish(data): Function;
  loading: boolean;
  paymentInformation: any;
}

export function DirectDepositSettingForm({ onFinish, paymentInformation, loading }: IProps) {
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
      name="directDepositSettingForm"
      className="performerEditForm"
      initialValues={{ ...initFormValue }}
    >
      <Row>
        <Col xs={24} sm={12}>
          <FormInputItem fields={leftFormItem} />
        </Col>
        <Col xs={24} sm={12}>
          <FormInputItem fields={rightInputFrom} />
        </Col>
      </Row>
      <Form.Item {...tailFormItemLayout}>
        <Button type="primary" htmlType="submit" loading={loading}>
          <FormatTranslation id="common:saveChange" />
        </Button>
      </Form.Item>
    </Form>
  );
}
