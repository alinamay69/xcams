import { formatMessage } from '@components/translation/FormatTranslation';
import { Table } from 'antd';
import React from 'react';
import { Breakpoint } from 'src/lib';

interface IProps {
  earnings: any;
  searching: boolean;
  total: number;
  pageSize: number;
  onChange(pagination, filters, sorter, extra): Function;
}

const breakPoint: Breakpoint[] = ['md'];

function EarningHistoryTable({
  earnings,
  searching,
  total,
  pageSize,
  onChange
}: IProps) {
  const columns = [
    {
      title: formatMessage('cmmTime'),
      key: 'daterange',
      responsive: breakPoint,
      render(data, record) {
        return <span>{`${record.fromDate} - ${record.toDate}`}</span>;
      }
    },
    {
      title: formatMessage('amount'),
      dataIndex: 'amount',
      key: 'amount'
    },
    {
      title: formatMessage('type'),
      key: 'type',
      dataIndex: 'type'
    },
    {
      title: formatMessage('from'),
      dataIndex: 'performer',
      key: 'performer'
    },
    {
      title: formatMessage('dateTime'),
      dataIndex: 'time',
      key: 'time'
    }
  ];
  const dataSource = earnings.map((p) => ({ ...p, key: p._id }));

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

export default EarningHistoryTable;
