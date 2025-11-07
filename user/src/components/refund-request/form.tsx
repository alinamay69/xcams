import FormInputItem from '@components/common/base/input-item-list';
import { formatMessage, FormatTranslation } from '@components/translation/FormatTranslation';
import {
  Button,
  Col,
  Form,
  Input,
  InputNumber,
  Row,
  Select,
  Space
} from 'antd';
import { FormItemProps } from 'antd/lib/form/FormItem';
import Router from 'next/router';
import React from 'react';
import { IOrder, IPerformer, IRefundRequest } from 'src/interfaces';
import { formItemLayout, tailFormItemLayout } from 'src/lib';

interface IProps {
  onFinish(data: any): Function;
  loading: boolean;
  performers?: IPerformer[];
  products?: IOrder[];
  onChangePerformer: Function;
}

const initialValues: Partial<IRefundRequest> = {
  description: '',
  sourceId: '',
  sourceType: 'order',
  performerId: '',
  token: 0
};

function RefundRequestForm({
  onFinish,
  loading,
  performers = [],
  products = [],
  onChangePerformer
}: IProps) {
  const [form] = Form.useForm();
  const performerSelectOptions = performers && performers.map((per) => ({
    label: per.username,
    value: per._id
  }));
  const productSelectOptions = products && products.map((prod) => ({
    label: `${prod.productsInfo && prod.productsInfo[0] ? prod.productsInfo[0].name : 'N/A'} - ${prod.orderNumber}`,
    value: prod._id
  }));

  const leftFormItem: FormItemProps[] = [
    {
      name: 'performerId',
      label: formatMessage('performer'),
      rules: [
        {
          required: true,
          message: `${formatMessage('errSelectPerformer')}!`
        }
      ],
      children: (
        <Select
          showSearch
          optionFilterProp="label"
          placeholder={formatMessage('plsSelectPerformer')}
          options={performerSelectOptions}
          onChange={(value) => { form.setFieldsValue({ sourceId: '' }); onChangePerformer(value); }}
          dropdownRender={(menu) => menu}
        />
      )
    },
    {
      name: 'description',
      label: formatMessage('description'),
      children: <Input.TextArea placeholder={formatMessage('enterDes')} />
    }
  ];
  const rightInputFrom: FormItemProps[] = [
    {
      name: 'sourceId',
      label: formatMessage('product'),
      rules: [
        {
          required: true,
          message: `${formatMessage('errSelectProduct')}!`
        }
      ],
      children: (
        <Select
          showSearch
          optionFilterProp="label"
          placeholder={formatMessage('plsSelectProduct')}
          options={productSelectOptions}
          onChange={(value) => {
            const prod = products.find((p) => p._id === value);
            prod && form.setFieldsValue({ token: prod.totalPrice });
          }}
          dropdownRender={(menu) => menu}
        />
      )
    },
    {
      name: 'token',
      label: formatMessage('token'),
      rules: [
        {
          required: true,
          message: `${formatMessage('errInputProductToken')}!`
        }
      ],
      children: (
        <InputNumber min={1} disabled />
      )
    }
  ];

  return (
    <Form
      {...formItemLayout}
      form={form}
      onFinish={onFinish}
      name="productsForm"
      className="product-form"
      initialValues={{ ...initialValues }}
      layout="vertical"
    >
      <Row gutter={25}>
        <Col sm={12} xs={24} md={12} lg={12}>
          <FormInputItem fields={leftFormItem} />
        </Col>
        <Col sm={12} xs={24} md={12} lg={12}>
          <FormInputItem fields={rightInputFrom} />
        </Col>
      </Row>
      <Form.Item {...tailFormItemLayout}>
        <Space>
          <Button type="primary" htmlType="submit" disabled={loading} loading={loading}>
            <FormatTranslation id="common:saveChanges" />
          </Button>
          <Button
            type="primary"
            onClick={() => Router.push('/account/user/refund-request')}
          >
            <FormatTranslation id="common:back" />
          </Button>
        </Space>
      </Form.Item>
    </Form>
  );
}

export default RefundRequestForm;
