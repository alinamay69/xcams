import { EditOutlined, EyeOutlined } from '@ant-design/icons';
import { formatMessage, FormatTranslation } from '@components/translation/FormatTranslation';
import { Space, Table, Tag } from 'antd';
import Router from 'next/router';
import React from 'react';
import { Breakpoint, formatDate } from 'src/lib';

interface IProps {
  requests: any;
  searching: boolean;
  total: number;
  pageSize: number;
  onChange(pagination, filters, sorter, extra): Function;
  showDetail?: Function;
}

const breakPoint: Breakpoint[] = ['md'];

function StudioPayoutRequestTable({
  requests,
  searching,
  total,
  pageSize,
  onChange,
  showDetail = () => {}
}: IProps) {
  const columns = [
    {
      title: formatMessage('date'),
      key: 'daterange',
      responsive: breakPoint,
      render(data, record) {
        return (
          <span>
            {`${formatDate(record.fromDate, 'DD/MM/YYYY')} - ${formatDate(
              record.toDate,
              'DD/MM/YYYY'
            )}`}
          </span>
        );
      }
    },
    {
      title: formatMessage('status'),
      dataIndex: 'status',
      key: 'status',
      render(status: string) {
        switch (status) {
          case 'pending':
            return <Tag color="warning"><FormatTranslation id="common:pending" /></Tag>;
          case 'approved':
            return <Tag color="blue"><FormatTranslation id="common:approved" /></Tag>;
          case 'cancelled':
            return <Tag color="volcano"><FormatTranslation id="common:canceled" /></Tag>;
          case 'completed': default:
            return <Tag color="green"><FormatTranslation id="common:completed" /></Tag>;
        }
      }
    },
    {
      title: formatMessage('dateRequested'),
      key: 'createdAt',
      dataIndex: 'createdAt',
      render(data, record) {
        return <span>{formatDate(record.fromDate)}</span>;
      }
    },
    {
      title: formatMessage('action'),
      dataIndex: 'performer',
      key: 'performer',
      render(data, record) {
        const { id } = record._id;
        return (
          <Space>
            <EyeOutlined onClick={() => showDetail(record)} />
            <EditOutlined
              onClick={() => Router.push(`/studio/payout-requests/update?id=${id}`)}
            />
          </Space>
        );
      }
    }
  ];
  const dataSource = requests.map((p) => ({ ...p, key: p._id }));

  return (
    <Table
      dataSource={dataSource}
      columns={columns}
      className="table"
      pagination={{
        total,
        pageSize
      }}
      scroll={{ x: true }}
      showSorterTooltip={false}
      loading={searching}
      onChange={onChange}
    />
  );
}

export default StudioPayoutRequestTable;
