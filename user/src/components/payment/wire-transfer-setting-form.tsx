/* eslint-disable no-nested-ternary */
import { formatMessage, FormatTranslation } from '@components/translation/FormatTranslation';
import {
  Button,
  Col, Form, Input, Row, Select
} from 'antd';
import FormItem from 'antd/lib/form/FormItem';
import { useEffect } from 'react';

const PAYMENT_INFO_CURRENCY = {
  eurEuro: 'EUR (Euro)',
  usdUnitedStatesDollars: 'USD (U.S Dollar)'
};
const { Item } = Form;
const { Option } = Select;
const initFormValue = {
  type: 'wireTransfer',
  withdrawCurrency: 'eurEuro',
  taxPayer: ''
};
const formItemLayout = {
  labelCol: {
    xs: {
      span: 24
    },
    sm: {
      span: 24
    }
  },
  wrapperCol: {
    xs: {
      span: 24
    },
    sm: {
      span: 20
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

interface IProps {
  onFinish(data): Function;
  loading: boolean;
  paymentInformation: any;
}

export function WireTransferSettingForm({ onFinish, loading, paymentInformation }: IProps) {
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
      name="paymentInfoSettingForm"
      className="performerEditForm"
      validateMessages={{ required: `${formatMessage('errFieldRequired')}!` }}
      initialValues={{ ...initFormValue }}
    >
      <Row>
        <Col xs={24} sm={12}>
          <Item
            name="withdrawCurrency"
            key="withdrawCurrency"
            rules={[{ required: true }]}
            label={formatMessage('withdrawCurrency')}
          >
            <Select>
              {Object.keys(PAYMENT_INFO_CURRENCY).map((key) => (
                <Option value={key} key={key}>
                  {PAYMENT_INFO_CURRENCY[key]}
                </Option>
              ))}
            </Select>
          </Item>
          <Item name="taxPayer" key="taxPayer" label="Taxpayer ID/SSN">
            <Input />
          </Item>
          <Item
            name="bankName"
            key="bankName"
            label={formatMessage('bankName')}
            dependencies={['type']}
            rules={[{ required: true }]}
          >
            <Input />
          </Item>
          <Item
            name="bankAddress"
            key="bankAddress"
            label={formatMessage('bankAddress')}
            dependencies={['type']}
            rules={[{ required: true }]}
          >
            <Input />
          </Item>
          <Item
            name="bankSWIFTBICABA"
            key="bankSWIFTBICABA"
            label="Bank SWIFT-BIC/ABA"
            dependencies={['type']}
            rules={[{ required: true }]}
          >
            <Input />
          </Item>
          <Item
            name="additionalInformation"
            key="additionalInformation"
            label={formatMessage('additionalInformation')}
          >
            <Input.TextArea />
          </Item>
        </Col>
        <Col xs={24} sm={12}>
          <Item
            name="bankCity"
            key="bankCity"
            label={formatMessage('bankCity')}
            dependencies={['type']}
            rules={[{ required: true }]}
          >
            <Input />
          </Item>
          <Item
            name="bankState"
            key="bankState"
            label={formatMessage('bankState')}
            dependencies={['type']}
            rules={[{ required: true }]}
          >
            <Input />
          </Item>
          <Item
            name="bankZip"
            key="bankZip"
            label={formatMessage('bankZip')}
            dependencies={['type']}
            rules={[{ required: true }]}
          >
            <Input />
          </Item>
          <Item
            name="bankCountry"
            key="bankCountry"
            label={formatMessage('bankCountry')}
            dependencies={['type']}
            rules={[{ required: true }]}
          >
            <Input />
          </Item>
          <Item
            name="bankAcountNumber"
            key="bankAcountNumber"
            label={formatMessage('bankAccountNumber')}
            dependencies={['type']}
            rules={[{ required: true }]}
          >
            <Input />
          </Item>
          <Item
            name="holderOfBankAccount"
            key="holderOfBankAccount"
            label={formatMessage('primaryAccountHolder')}
            dependencies={['type']}
            rules={[{ required: true }]}
          >
            <Input />
          </Item>
        </Col>
      </Row>
      <FormItem {...tailFormItemLayout}>
        <Button type="primary" htmlType="submit" loading={loading}>
          <FormatTranslation id="common:saveChange" />
        </Button>
      </FormItem>
    </Form>
  );
}
