import { formatMessage, FormatTranslation } from '@components/translation/FormatTranslation';
import {
  Table, Tag
} from 'antd';
import React from 'react';
import { IRefundRequest } from 'src/interfaces';
import { formatDate } from 'src/lib';

interface IProps {
  requests: IRefundRequest[];
  rowKey: string;
  pageSize: number;
  total: number;
  onChange: Function;
}

export function RefundRequestTable({
  requests,
  rowKey,
  pageSize,
  total,
  onChange
}: IProps) {
  const columns = [
    {
      title: formatMessage('performer'),
      dataIndex: 'performerId',
      key: 'performerId',
      render(data, record) {
        return <span>{(record?.performerInfo?.username) || 'N/A'}</span>;
      }
    },
    {
      title: formatMessage('product'),
      dataIndex: 'sourceId',
      key: 'sourceId',
      render(data, record) {
        return <span>{(record.productInfo && record.productInfo.name) || 'N/A'}</span>;
      }
    },
    {
      title: formatMessage('quantity'),
      dataIndex: 'sourceId',
      render(data, record) {
        return <span>{(record.orderInfo && record.orderInfo.quantity) || 'N/A'}</span>;
      }
    },
    {
      title: formatMessage('tokens'),
      dataIndex: 'token',
      align: 'center' as 'center',
      render(data) {
        return <span>{data}</span>;
      }
    },
    {
      title: formatMessage('orderNumber'),
      align: 'center' as 'center',
      render: (record) => (record?.orderInfo?.orderNumber || 'N/A')
    },
    {
      title: formatMessage('status'),
      dataIndex: 'status',
      key: 'status',
      filters: [
        { text: formatMessage('resolved'), value: 'resolved' },
        { text: formatMessage('pending'), value: 'pending' },
        { text: formatMessage('rejected'), value: 'rejected' }
      ],
      onFilter: (value, record) => record.status.includes(value),
      render(status: string) {
        switch (status) {
          case 'resolved':
            return <Tag color="green"><FormatTranslation id="common:resolved" /></Tag>;
          case 'pending':
            return <Tag color="warning"><FormatTranslation id="common:pending" /></Tag>;
          case 'rejected':
            return <Tag color="default"><FormatTranslation id="common:rejected" /></Tag>;
          default:
            return <Tag color="default"><FormatTranslation id="common:rejected" /></Tag>;
        }
      }
    },
    {
      title: formatMessage('lastUpdated'),
      dataIndex: 'updatedAt',
      sorter: true,
      key: 'updatedAt',
      render(date: Date) {
        return <span>{formatDate(date)}</span>;
      }
    }
  ];
  return (
    <Table
      columns={columns}
      rowKey={rowKey}
      dataSource={requests}
      pagination={{ total, pageSize }}
      onChange={onChange.bind(this)}
    />
  );
}
