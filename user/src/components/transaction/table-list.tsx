import { formatMessage, FormatTranslation } from '@components/translation/FormatTranslation';
import {
  Table, Tag
} from 'antd';
import React from 'react';
import { IProduct, ITransaction } from 'src/interfaces';
import { formatDate } from 'src/lib';

interface IProps {
  transactions: ITransaction[];
  rowKey: string;
  pageSize: number;
  total: number;
  onChange: Function;
}

export function TransactionHistoryTable({
  transactions,
  rowKey,
  pageSize,
  total,
  onChange
}: IProps) {
  const columns = [
    {
      title: formatMessage('transactionID'),
      dataIndex: '_id',
      key: '_id',
      render: (_id: string) => _id?.slice(16, 24).toUpperCase() || 'N/A',
      responsive: ['xxl', 'xl', 'lg', 'md']
    },
    {
      title: formatMessage('products'),
      dataIndex: 'products',
      key: 'products',
      render(products: IProduct[]) {
        return (products || []).map((product) => (
          <p>
            <strong>{product.name}</strong>
            {' '}
            <br />
            <small>{product?.description?.slice(0, 150) || ''}</small>
          </p>
        ));
      }
    },
    {
      title: formatMessage('price'),
      dataIndex: 'totalPrice',
      key: 'totalPrice',
      align: 'center' as 'center',
      sorter: true,
      render: (totalPrice: number) => totalPrice?.toFixed(2) || 'N/A'
    },
    {
      title: formatMessage('status'),
      dataIndex: 'status',
      key: 'status',
      responsive: ['xxl', 'xl', 'lg', 'md'],
      filters: [
        { text: formatMessage('success'), value: 'success' },
        { text: formatMessage('pending'), value: 'pending' },
        { text: formatMessage('canceled'), value: 'canceled' }
      ],
      onFilter: (value, record) => record.status.includes(value),
      render(status: string) {
        switch (status) {
          case 'success':
            return <Tag color="green"><FormatTranslation id="common:success" /></Tag>;
          case 'pending':
            return <Tag color="warning"><FormatTranslation id="common:pending" /></Tag>;
          case 'canceled':
            return <Tag color="default"><FormatTranslation id="common:canceled" /></Tag>;
          default:
            return <Tag color="default"><FormatTranslation id="common:canceled" /></Tag>;
        }
      }
    },
    {
      title: formatMessage('createdOn'),
      dataIndex: 'createdAt',
      sorter: true,
      key: 'createdAt',
      render(date: Date) {
        return <span>{formatDate(date)}</span>;
      }
    }
  ] as any;
  return (
    <Table
      columns={columns}
      rowKey={rowKey}
      dataSource={transactions}
      pagination={{ total, pageSize }}
      onChange={onChange.bind(this)}
    />
  );
}

export default TransactionHistoryTable;
