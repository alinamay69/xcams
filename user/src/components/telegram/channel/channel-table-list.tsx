import { DeleteOutlined, EditOutlined } from '@ant-design/icons';
import {
  Button, Space, Table, Tag
} from 'antd';
import React from 'react';
import { IChannel } from 'src/interfaces';

interface IProps {
  channels: IChannel[];
  searching: boolean;
  total: number;
  pageSize: number;
  onChange(pagination, filters, sorter, extra): Function;
  handleUpdate: Function;
  handleDelete: Function;
  sendTestMessage: Function;
}

const customCell = ({ children, bordered }) => <td style={{ border: bordered ? '1px solid #f4f4f4' : 'none' }}>{children}</td>;

function ChannelListingTable({
  channels,
  searching,
  total,
  pageSize,
  onChange,
  handleUpdate,
  handleDelete,
  sendTestMessage
}: IProps) {
  const columns = [
    {
      title: 'Name',
      dataIndex: 'channelName',
      key: 'channelName'
    },
    {
      title: 'Chat ID',
      key: 'chatId',
      dataIndex: 'chatId'
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render(status: string) {
        switch (status) {
          case 'active':
            return <Tag color="green">Active</Tag>;
          case 'inactive':
            return <Tag color="volcano">Inactive</Tag>;
          default:
            return <Tag>{status}</Tag>;
        }
      }
    },
    {
      title: 'Action',
      dataIndex: '_id',
      key: 'action',
      render: (id: string) => (
        <Space>
          <Button onClick={() => handleUpdate(id)}>
            <EditOutlined />
          </Button>
          <Button onClick={() => handleDelete(id)}>
            <DeleteOutlined />
          </Button>
          <Button onClick={() => sendTestMessage(id)}>
            Send test message
          </Button>
        </Space>
      )
    }
  ] as any;
  const dataSource = channels.map((c) => ({ ...c, key: c._id }));

  return (
    <Table
      dataSource={dataSource}
      columns={columns}
      className="model-channel-table"
      pagination={{
        total,
        pageSize,
        showSizeChanger: false,
        position: ['bottomCenter']
      }}
      scroll={{ x: 500 }}
      showSorterTooltip={false}
      loading={searching}
      onChange={onChange}
      bordered
      components={{
        body: {
          cell: customCell
        }
      }}
      locale={{
        emptyText: 'No data'
      }}
    />
  );
}

export default ChannelListingTable;
