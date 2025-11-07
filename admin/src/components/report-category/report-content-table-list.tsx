import { DeleteOutlined, EyeOutlined, StopOutlined } from '@ant-design/icons';
import { DropdownAction } from '@components/common/dropdown-action';
import { formatDate } from '@lib/date';
import {
  Avatar,
  Table, Tag, Tooltip
} from 'antd';
import Router from 'next/router';

interface IProps {
  items: any[];
  total: number;
  pageSize: number;
  searching: boolean;
  submiting: boolean;
  onChange: Function;
  onDeleteObject: Function;
  onOpenObject: Function;
  onReject: Function;
}

function ReportContentTableList({
  items,
  total,
  pageSize,
  searching,
  submiting,
  onChange,
  onDeleteObject,
  onOpenObject,
  onReject
}: IProps) {
  const columns = [
    {
      title: 'Reporter',
      dataIndex: 'sourceInfo',
      key: 'sourceInfo',
      render: (user) => (
        <span>
          <Avatar src={user?.avatar || '/no-avatar.png'} />
          {' '}
          {user?.name || user?.username || 'N/A'}
        </span>
      )
    },
    {
      title: 'Content type',
      dataIndex: 'target',
      key: 'target',
      render: (target) => <span>{target || 'N/A'}</span>
    },
    {
      title: 'Model',
      dataIndex: 'performerInfo',
      key: 'performerInfo',
      render: (performer) => (
        <span>
          {performer?.name || performer?.username || 'N/A'}
        </span>
      )
    },
    {
      title: 'Description',
      dataIndex: 'description',
      key: 'description',
      render: (description) => (
        <Tooltip title={description}>
          <div style={{
            width: 150, whiteSpace: 'nowrap', textOverflow: 'ellipsis', overflow: 'hidden'
          }}
          >
            {description || 'N/A'}
          </div>
        </Tooltip>
      )
    },
    {
      title: 'Status',
      render(record: any) {
        switch (record.status) {
          case 'reported':
            return <Tag color="green">Reported</Tag>;
          case 'rejected':
            return <Tag color="orange">Rejected</Tag>;
          case 'deleted':
            return <Tag color="red">Deleted</Tag>;
          default: return <Tag color="default">{record.status}</Tag>;
        }
      }
    },
    {
      title: 'Created At',
      dataIndex: 'createdAt',
      key: 'createdAt',
      render: (createdAt: Date) => <span>{formatDate(createdAt)}</span>
    },
    {
      title: 'Actions',
      key: '_id',
      render: (record: any) => (
        <DropdownAction
          menuOptions={[
            {
              key: 'Reject',
              name: '',
              children: (
                <a>
                  <StopOutlined />
                  {' '}
                  Reject Report
                </a>
              ),
              onClick: () => !submiting && record.status === 'reported' && onReject(record)
            },
            {
              key: 'view',
              name: '',
              children: (
                <a>
                  <EyeOutlined />
                  {' '}
                  Content
                </a>
              ),
              onClick: () => (!submiting && record.target === 'stream' ? Router.push(
                {
                  pathname: '/report-content/view',
                  query: { id: record._id }
                },
                `/report-content/view?id=${record._id}`,
                {
                  shallow: false
                }
              ) : onOpenObject(record))
            },
            {
              key: 'delete',
              name: '',
              children: (
                <a>
                  <DeleteOutlined />
                  {' '}
                  Delete
                </a>
              ),
              onClick: () => onDeleteObject && onDeleteObject(record)
            }
          ]}
        />
      )
    }
  ];

  const dataSource = items.map((p) => ({ ...p, key: p._id }));

  return (
    <Table
      dataSource={dataSource}
      columns={columns}
      className="table"
      pagination={{
        total,
        pageSize
      }}
      rowKey="_id"
      loading={searching}
      onChange={onChange.bind(this)}
    />
  );
}
export default ReportContentTableList;
