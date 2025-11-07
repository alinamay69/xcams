import { DeleteOutlined } from '@ant-design/icons';
import { formatMessage } from '@components/translation/FormatTranslation';
import { Table } from 'antd';
import React from 'react';
import { Breakpoint } from 'src/lib';

interface IProps {
  commissions: any;
  searching: boolean;
  total: number;
  pageSize: number;
  deleteCommission(id: string): Function;
}

const breakPoint: Breakpoint[] = ['md'];

function EarningHistoryTable({
  commissions,
  searching,
  total,
  pageSize,
  deleteCommission
}: IProps) {
  const columns = [
    {
      title: formatMessage('performer'),
      dataIndex: 'performer',
      key: 'performer',
      responsive: breakPoint
    },
    {
      title: `(%) ${formatMessage('commission')}`,
      dataIndex: 'commission',
      key: 'performer'
    },
    {
      title: formatMessage('activeDate'),
      key: 'activeDate',
      dataIndex: 'activeDate'
    },
    {
      title: formatMessage('actions'),
      dataIndex: '_id',
      render: (id: string) => (
        <span>
          <DeleteOutlined onClick={() => deleteCommission(id)} />
        </span>
      )
    }
  ];
  const dataSource = commissions.map((p) => ({ ...p, key: p._id }));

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
    />
  );
}

export default EarningHistoryTable;
