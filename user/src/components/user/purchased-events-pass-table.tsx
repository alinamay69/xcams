import { formatDate } from '@lib/date';
import { Table } from 'antd';

interface IProps {
    transactions: any;
    searching: boolean;
    total: number;
    pageSize: number;
    onChange(pagination, filters, sorter, extra): Function;
  }

export default function PurchasedEventsPassTable({
  transactions,
  searching,
  total,
  pageSize,
  onChange
}: IProps) {
  const columns = [
    {
      title: 'Title',
      dataIndex: 'name',
      key: 'name',
      render(name, record) {
        return (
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
        );
      }
    },
    {
      title: 'Seller / To',
      dataIndex: 'sellerId',
      key: 'sellerId',
      render: (_, record) => record.sellerInfo?.username || 'N/A',
      responsive: ['xxl', 'xl', 'lg', 'md']
    },
    {
      title: 'Tokens',
      dataIndex: 'totalPrice',
      key: 'totalPrice',
      sorter: true
    },
    {
      title: 'Description',
      dataIndex: 'description',
      key: 'description',
      render(_, record) {
        return (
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
            {record.targetInfo?.description}
          </span>
        );
      }
    },
    {
      title: 'Start At',
      dataIndex: 'startAt',
      key: 'startAt',
      responsive: ['xxl', 'xl', 'lg', 'md'],
      render(_, record) {
        return (
          <span>{formatDate(record.targetInfo?.startAt, 'MMMM DD, YYYY HH:mm')}</span>
        );
      },
      sorter: true
    },
    {
      title: 'End At',
      dataIndex: 'endAt',
      key: 'endAt',
      responsive: ['xxl', 'xl', 'lg', 'md'],
      render: (_, record) => (
        <span>{formatDate(record.targetInfo?.endAt, 'MMMM DD, YYYY HH:mm')}</span>
      ),
      sorter: true
    },
    {
      title: 'Created At',
      dataIndex: 'createdAt',
      key: 'createdAt',
      responsive: ['xxl', 'xl', 'lg', 'md'],
      render: (date: Date) => (
        <span>{formatDate(date, 'MMMM DD, YYYY HH:mm')}</span>
      ),
      sorter: true
    }
  ] as any;
  const dataSource = transactions.map((p) => ({ ...p, key: p._id }));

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
    />
  );
}
