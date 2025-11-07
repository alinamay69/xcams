import { DeleteOutlined, EditOutlined } from '@ant-design/icons';
import {
  Button, Space, Table
} from 'antd';
import React from 'react';
import { IBot } from 'src/interfaces';

interface IProps {
  bots: IBot[];
  searching: boolean;
  total: number;
  pageSize: number;
  onChange(pagination, filters, sorter, extra): Function;
  handleUpdate: Function;
  handleDelete: Function;
  getUpdate: Function;
}

const customCell = ({ children, bordered }) => <td style={{ border: bordered ? '1px solid #f4f4f4' : 'none' }}>{children}</td>;

function BotListingTable({
  bots,
  searching,
  total,
  pageSize,
  onChange,
  handleUpdate,
  handleDelete,
  getUpdate
}: IProps) {
  const columns = [
    {
      title: 'Bot Name',
      dataIndex: 'username',
      key: 'username'
    },
    {
      title: 'Token',
      key: 'token',
      dataIndex: 'token'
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
          <Button style={{ margin: '5px' }} type="primary" onClick={() => getUpdate(id)}>Get update</Button>
        </Space>
      )
    }
  ] as any;
  const dataSource = bots.map((c) => ({ ...c, key: c._id }));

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

export default BotListingTable;
