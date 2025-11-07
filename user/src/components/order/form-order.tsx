/* eslint-disable react/require-default-props */

import { DownloadOutlined } from '@ant-design/icons';
import NumberFormat from '@components/common/layout/numberformat';
import Page from '@components/common/layout/page';
import { PerformerUsername } from '@components/performer';
import { formatMessage, FormatTranslation } from '@components/translation/FormatTranslation';
import {
  Button, Form, Input, Select, Space,
  Tag
} from 'antd';
import Router from 'next/router';
import React from 'react';
import { OrderStatus } from 'src/components/order';
import { IOrder } from 'src/interfaces';

import style from './detail.module.less';

interface IProps {
  order: IOrder;
  loading: boolean;
  isUpdating: boolean;
  onFinish: any;
  disableUpdate: boolean;
  isUser?: boolean;
  onDownloadClick?: any;
}

export function FormOrder({
  order,
  loading,
  isUpdating,
  onFinish,
  disableUpdate,
  isUser,
  onDownloadClick
}: IProps) {
  return (
    <Page>
      {order && (
        <div className="main-container">
          <Form
            onFinish={onFinish}
            initialValues={order}
            id={style['form-update-order']}
          >
            <Form.Item wrapperCol={{ sm: { span: 12 } }}>
              <Tag color="magenta">
                #
                {order.orderNumber}
              </Tag>
            </Form.Item>
            <Form.Item label="Buyer">
              {order?.buyerInfo?.displayName || order.buyerInfo?.username || 'N/A'}
            </Form.Item>
            <Form.Item label={<FormatTranslation id="common:seller" />}>
              {order.sellerSource === 'system' ? (
                'System'
              ) : order?.sellerInfo ? (
                <PerformerUsername performer={order.sellerInfo} />
              ) : (
                'N/A'
              )}
            </Form.Item>
            <Form.Item label={<FormatTranslation id="common:productName" />}><div style={{ wordBreak: 'break-word' }}>{order.name}</div></Form.Item>
            <Form.Item label={<FormatTranslation id="common:productInfo" />}><div style={{ wordBreak: 'break-word' }}>{order.description}</div></Form.Item>
            {order.productType === 'digital' && isUser ? (
              <Form.Item>
                <Button icon={<DownloadOutlined />} onClick={onDownloadClick}>
                  <FormatTranslation id="common:clickToDownload" />
                </Button>
              </Form.Item>
            ) : null}

            <Form.Item label={<FormatTranslation id="common:quantity" />}>{order.quantity}</Form.Item>
            <Form.Item label={<FormatTranslation id="common:totalPrice" />}>
              {order.payBy === 'token' ? (
                <NumberFormat value={order.totalPrice} suffix=" tokens" />
              ) : (
                <span>
                  $
                  <NumberFormat value={order.totalPrice} />
                </span>
              )}
            </Form.Item>
            {order.productType === 'physical' ? (
              <>
                <Form.Item label={<FormatTranslation id="common:deliveryAddress" />}>
                  {order.deliveryAddress || 'N/A'}
                </Form.Item>
                <Form.Item label={<FormatTranslation id="common:deliveryPostalCode" />}>
                  {order.postalCode || 'N/A'}
                </Form.Item>
                <Form.Item name="shippingCode" label={<FormatTranslation id="common:shippingCode" />}>
                  {!isUser ? (
                    <Input placeholder={formatMessage('enterShippingCodeHere')} />
                  ) : (
                    order.shippingCode
                  )}
                </Form.Item>
              </>
            ) : null}

            {!disableUpdate && order.productType === 'physical' ? (
              <Form.Item name="deliveryStatus" label={<FormatTranslation id="common:deliveryStatus" />}>
                <Select>
                  <Select.Option key="processing" value="processing">
                    <FormatTranslation id="common:processing" />
                  </Select.Option>
                  <Select.Option key="shipping" value="shipping">
                    <FormatTranslation id="common:shipping" />
                  </Select.Option>
                  <Select.Option key="delivered" value="delivered">
                    <FormatTranslation id="common:delivered" />
                  </Select.Option>
                  <Select.Option key="refunded" value="refunded">
                    <FormatTranslation id="common:refunded" />
                  </Select.Option>
                  <Select.Option key="created" value="created">
                    <FormatTranslation id="common:created" />
                  </Select.Option>
                  <Select.Option key="pending" value="pending">
                    <FormatTranslation id="common:pending" />
                  </Select.Option>
                </Select>
              </Form.Item>
            ) : (
              <Form.Item name="deliveryStatus" label={<FormatTranslation id="common:deliveryStatus" />}>
                <OrderStatus status={order.deliveryStatus} />
              </Form.Item>
            )}

            <Form.Item>
              <Space>
                <Button type="primary" onClick={() => Router.back()}>
                  <FormatTranslation id="common:back" />
                </Button>
                <Button
                  type="primary"
                  htmlType="submit"
                  loading={isUpdating}
                  disabled={loading}
                  hidden={disableUpdate}
                >
                  <FormatTranslation id="common:update" />
                </Button>
              </Space>
            </Form.Item>
          </Form>
        </div>
      )}
    </Page>
  );
}

export default FormOrder;
