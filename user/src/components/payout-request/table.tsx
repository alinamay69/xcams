import { formatMessage, FormatTranslation } from '@components/translation/FormatTranslation';
import { Table, Tag } from 'antd';
import Link from 'next/link';
import React from 'react';
import { PayoutRequestInterface } from 'src/interfaces';
import { Breakpoint, formatDate } from 'src/lib';

interface IProps {
  payouts: PayoutRequestInterface[];
  searching: boolean;
  total: number;
  pageSize: number;
  onChange(pagination, filters, sorter, extra): Function;
  role?: string;
}

const breakPoint: Breakpoint[] = ['md'];
const format = 'DD/MM/YYYY';
function PayoutRequestList({
  payouts,
  searching,
  total,
  pageSize,
  role = '',
  onChange
}: IProps) {
  const columns = [
    {
      title: formatMessage('payPeriod'),
      key: 'payPeriod',
      responsive: breakPoint,
      render: ({ fromDate, toDate } : any) => (
        <span>
          {`${formatDate(fromDate, format)} - ${formatDate(
            toDate,
            format
          )}`}
        </span>
      )
    },
    {
      title: formatMessage('paymentAccountType'),
      key: 'paymentAccountType',
      dataIndex: 'paymentAccountType',
      editable: false
    },
    {
      title: formatMessage('tokens'),
      key: 'tokenMustPay',
      dataIndex: 'tokenMustPay',
      editable: false
    },
    {
      title: formatMessage('status'),
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => {
        switch (status) {
          case 'approved':
            return <Tag color="blue"><FormatTranslation id="common:approved" /></Tag>;
          case 'pending':
            return <Tag color="warning"><FormatTranslation id="common:pending" /></Tag>;
          case 'rejected':
            return <Tag color="volcano"><FormatTranslation id="common:rejected" /></Tag>;
          case 'done':
            return <Tag color="green"><FormatTranslation id="common:paid" /></Tag>;
          default:
            return <Tag color="green">{status}</Tag>;
        }
      }
    },
    {
      title: formatMessage('dateRequested'),
      key: 'createdAt',
      dataIndex: 'createdAt',
      render: (createdAt: Date) => <span>{formatDate(createdAt)}</span>,
      sorter: true
    },
    {
      title: formatMessage('paymentDetails'),
      key: 'details',
      render: (request: PayoutRequestInterface) => (
        <Link
          href={{
            pathname:
              role === 'studio'
                ? '/studio/payout-requests/[id]/update'
                : '/account/performer/payout-requests/[id]/update',
            query: {
              // eslint-disable-next-line react/destructuring-assignment
              id: request._id,
              data: JSON.stringify(request)
            }
          }}
          as={
            role === 'studio'
              // eslint-disable-next-line react/destructuring-assignment
              ? `/studio/payout-requests/${request._id}/update`
              // eslint-disable-next-line react/destructuring-assignment
              : `/account/performer/payout-requests/${request._id}/update`
          }
        >
          <a><FormatTranslation id="common:clickHereKnowMore" /></a>
        </Link>
      )
    }
  ];
  const dataSource = payouts.map((p) => ({ ...p, key: p._id }));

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

export default PayoutRequestList;
