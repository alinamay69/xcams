import { formatDate } from '@lib/date';
import {
  Avatar,
  Button,
  Table, Tag
} from 'antd';
import moment from 'moment';
import Link from 'next/link';
import React from 'react';
import { ISubscription } from 'src/interfaces';

type IProps = {
  dataSource: ISubscription[];
  pagination: any;
  rowKey: string;
  onChange(): any;
  loading: boolean;
  cancelSubscription: Function;
}

export function TableListSubscription({
  dataSource,
  pagination,
  rowKey,
  onChange,
  loading,
  cancelSubscription
}: IProps) {
  const columns = [
    {
      title: 'Model',
      dataIndex: 'performerInfo',
      render(data, records) {
        return (
          <Link
            href={{
              pathname: '/profile/[username]',
              query: { username: records?.performerInfo?.username || records?.performerInfo?._id }
            }}
            as={`/profile/${records?.performerInfo?.username || records?.performerInfo?._id}`}
          >
            <a>
              <Avatar src={records?.performerInfo?.avatar || '/no-avatar.png'} />
              {' '}
              {records?.performerInfo?.username || records?.performerInfo?.name || 'N/A'}
            </a>
          </Link>
        );
      }
    },
    {
      title: 'Type',
      dataIndex: 'subscriptionType',
      render(subscriptionType: string) {
        switch (subscriptionType) {
          case 'monthly':
            return <Tag color="#FFFF66">Gold Monthly Subscription</Tag>;
          case 'yearly':
            return <Tag color="#FFCC00">Gold Yearly Subscription</Tag>;
          case 'system':
            return <Tag color="orange">System</Tag>;
          case 'platinum_monthly':
            return <Tag color="#40F4D0">Platinum Monthly Subscription</Tag>;
          case 'platinum_yearly':
            return <Tag color="#00CED1">Platinum Yearly Subscription</Tag>;
          case 'diamond_monthly':
            return <Tag color="#87CEFA">Diamond Monthly Subscription</Tag>;
          case 'diamond_yearly':
            return <Tag color="#00BFFF ">Diamond Yearly Subscription</Tag>;
          default:
            return <Tag color="orange">{subscriptionType}</Tag>;
        }
      }
    },
    {
      title: 'Start Date',
      dataIndex: 'createdAt',
      render(data, records) {
        return <span>{records?.status === 'active' ? formatDate(records.createdAt, 'LL') : 'N/A'}</span>;
      }
    },
    {
      title: 'Renewal Date',
      dataIndex: 'expiredAt',
      render(date: Date, record: ISubscription) {
        return <span>{record.status === 'active' && record.subscriptionId && moment().isBefore(record.expiredAt) && formatDate(date, 'LL')}</span>;
      }
    },
    {
      title: 'Expiry Date',
      dataIndex: 'expiredAt',
      sorter: true,
      render(date: Date, record: ISubscription) {
        return <span>{(record.status !== 'active' || record.subscriptionType === 'system') ? formatDate(date, 'LL') : 'N/A'}</span>;
      }
    },
    {
      title: 'Status',
      dataIndex: 'status',
      render(status: string, record: ISubscription) {
        if (!moment().isBefore(record.expiredAt)) {
          return <Tag color="red">Suspended</Tag>;
        }
        switch (status) {
          case 'active':
            return <Tag color="green">Active</Tag>;
          case 'deactivated':
            return <Tag color="red">Inactive</Tag>;
          default: return <Tag color="red">Inactive</Tag>;
        }
      }
    },
    {
      title: 'Last update',
      dataIndex: 'updatedAt',
      sorter: true,
      render(date: Date) {
        return <span>{formatDate(date)}</span>;
      }
    },
    {
      title: 'Actions',
      render(record) {
        return record.status === 'active' && moment().isBefore(moment(record.expiredAt)) && (
          <Button danger onClick={() => cancelSubscription(record)}>
            Cancel subscription
          </Button>
        );
      }
    }
  ];
  return (
    <div className="table-responsive">
      <Table
        columns={columns}
        dataSource={dataSource}
        rowKey={rowKey}
        pagination={pagination}
        onChange={onChange}
        loading={loading}
      />
    </div>
  );
}
