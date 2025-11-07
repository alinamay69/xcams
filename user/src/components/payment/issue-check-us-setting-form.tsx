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
  paymentInformation: any
}

export function IssueCheckUSSetingForm({ onFinish, paymentInformation, loading }: IProps) {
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
            name="checkPayable"
            key="checkPayable"
            label={formatMessage('checkPayableTo')}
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
