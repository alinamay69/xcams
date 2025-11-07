import { formatMessage } from '@components/translation/FormatTranslation';
import { Table, Tooltip } from 'antd';
import React from 'react';
import { IPaymentTokenHistory } from 'src/interfaces';
import { formatDate } from 'src/lib';

interface IProps {
  paymentTokenHistory: IPaymentTokenHistory[];
  searching: boolean;
  total: number;
  pageSize: number;
  onChange(pagination, filters, sorter, extra): Function;
}

function ProductsTable({
  paymentTokenHistory,
  searching,
  total,
  pageSize,
  onChange
}: IProps) {
  const columns = [
    {
      title: 'ID',
      dataIndex: '_id',
      key: 'id',
      responsive: ['xxl', 'xl', 'lg', 'md']
    },
    {
      title: formatMessage('name'),
      dataIndex: 'name',
      key: 'name',
      render(name, record) {
        return (
          <Tooltip title={name || record.type}>
            <span
              style={{
                maxWidth: '300px',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                display: '-webkit-box',
                WebkitLineClamp: '1',
                WebkitBoxOrient: 'vertical'
              }}
            >
              {name || record.type}
            </span>
          </Tooltip>
        );
      }
    },
    {
      title: formatMessage('seller'),
      render: (record: any) => record.sellerInfo?.username || 'N/A'
    },
    {
      title: formatMessage('description'),
      dataIndex: 'description',
      key: 'description',
      render(description, record) {
        return (
          <Tooltip title={description || record.type}>
            <span
              style={{
                maxWidth: '300px',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                display: '-webkit-box',
                WebkitLineClamp: '1',
                WebkitBoxOrient: 'vertical'
              }}
            >
              {description || record.type}
            </span>
          </Tooltip>
        );
      }
    },
    {
      title: formatMessage('type'),
      dataIndex: 'target',
      key: 'target'
    },
    {
      title: formatMessage('createdAt'),
      dataIndex: 'createdAt',
      key: 'createdAt',
      render: (date: Date) => (
        <span>{formatDate(date, 'MM-DD-YYYY HH:mm')}</span>
      ),
      sorter: true
    }
  ] as any;
  const dataSource = paymentTokenHistory.map((p) => ({ ...p, key: p._id }));

  return (
    <Table
      dataSource={dataSource}
      columns={columns}
      className="table"
      pagination={{
        total,
        pageSize
      }}
      showSorterTooltip={false}
      loading={searching}
      onChange={onChange}
      scroll={{ x: 700, y: 650 }}
    />
  );
}

export default ProductsTable;
