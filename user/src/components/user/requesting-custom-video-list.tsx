import {
  Table, Tag
} from 'antd';
import React from 'react';
import { ICustomVideoRequest } from 'src/interfaces';

interface IProps {
  customVideoRequests: ICustomVideoRequest[];
  searching: boolean;
  total: number;
  pageSize: number;
  onChange(pagination, filters, sorter, extra): Function;
}

const customCell = ({ children, bordered }) => <td style={{ border: bordered ? '1px solid #f4f4f4' : 'none' }}>{children}</td>;

function RequestingCustomVideoList({
  customVideoRequests,
  searching,
  total,
  pageSize,
  onChange
}: IProps) {
  const columns = [
    {
      title: 'Video Title',
      dataIndex: 'customVideoInfo',
      key: 'customVideoInfo',
      render: (customVideoInfo: any) => <span>{customVideoInfo.title || ''}</span>
    },
    {
      title: 'Description',
      dataIndex: 'customVideoInfo',
      key: 'customVideoInfo',
      render: (customVideoInfo: any) => <span>{customVideoInfo.description || ''}</span>
    },
    {
      title: 'Price',
      dataIndex: 'customVideoInfo',
      key: 'customVideoInfo',
      render: (customVideoInfo: any) => <span>{customVideoInfo.price || 0}</span>
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render(status: string) {
        switch (status) {
          case 'active':
            return <Tag color="green">Approved</Tag>;
          case 'inactive':
            return <Tag color="red">Rejected</Tag>;
          case 'pending':
            return <Tag color="default">Pending</Tag>;
          default: return <Tag color="default">{status}</Tag>;
        }
      }
    },
    {
      title: 'Performer',
      dataIndex: 'performerInfo',
      key: 'performerInfo',
      render: (performerInfo: any) => <span>{performerInfo.username || ''}</span>
    },
    {
      title: 'Message',
      dataIndex: 'userNote',
      key: 'userNote',
      render: (userNote: string) => <span>{userNote || ''}</span>
    }
  ] as any;
  const dataSource = customVideoRequests?.map((p) => ({ ...p, key: p._id }));

  return (
    <Table
      dataSource={dataSource}
      columns={columns}
      className="model-custom-video-table"
      pagination={{
        total,
        pageSize,
        showSizeChanger: false,
        position: ['bottomCenter']
      }}
      scroll={{ x: 100 }}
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

export default RequestingCustomVideoList;
