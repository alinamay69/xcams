import { formatMessage } from '@components/translation/FormatTranslation';
import { formatDate } from '@lib/date';
import { Table } from 'antd';

import style from './stories-table.module.less';

interface IProps {
  stories: any;
  total: number;
  pageSize: number;
  onChange(pagination, filters, sorter, extra): Function;
}

function StoriesTable({
  stories = [],
  total,
  pageSize,
  onChange
}: IProps) {
  const columns = [
    {
      title: formatMessage('type'),
      dataIndex: 'type',
      key: 'type',
      responsive: ['xxl', 'xl', 'lg', 'md'],
      render: (type) => <span style={{ textTransform: 'capitalize' }}>{type}</span>
    },
    {
      title: formatMessage('views'),
      key: 'stats',
      dataIndex: 'stats',
      render: (stats: any) => <span>{stats?.views}</span>,
      sorter: true
    },
    {
      title: formatMessage('createdAt'),
      key: 'createdAt',
      dataIndex: 'createdAt',
      render: (createdAt: Date) => <span>{formatDate(createdAt)}</span>,
      sorter: true
    },
    {
      title: formatMessage('expiredAt'),
      key: 'expiredAt',
      dataIndex: 'expiredAt',
      render: (expiredAt: Date) => <span>{formatDate(expiredAt)}</span>,
      sorter: true
    }
  ] as any;
  const dataSource = stories.map((p) => ({ ...p, key: p._id }));

  return (
    <Table
      dataSource={dataSource}
      columns={columns}
      className={style['stories-table']}
      pagination={{
        total,
        pageSize
      }}
      showSorterTooltip={false}
      onChange={onChange}
    />
  );
}

export default StoriesTable;
