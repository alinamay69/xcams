import { CheckCircleOutlined, StopOutlined } from '@ant-design/icons';
import {
  Space, Table, Tag
} from 'antd';
import React from 'react';
import { ICustomVideoRequest } from 'src/interfaces';

interface IProps {
  customVideoRequests: ICustomVideoRequest[];
  searching: boolean;
  total: number;
  pageSize: number;
  reject?: Function;
  approve?: Function;
  onChange(pagination, filters, sorter, extra): Function;
}

const customCell = ({ children, bordered }) => <td style={{ border: bordered ? '1px solid #f4f4f4' : 'none' }}>{children}</td>;

function UserRequestCustomVideoList({
  customVideoRequests,
  searching,
  total,
  pageSize,
  onChange,
  reject = () => {},
  approve = () => {}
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
      title: 'User request',
      dataIndex: 'userInfo',
      key: 'userInfo',
      render: (userInfo: any) => <span>{userInfo.username || ''}</span>
    },
    {
      title: 'Message',
      dataIndex: 'userNote',
      key: 'userNote',
      render: (userNote: string) => <span>{userNote || ''}</span>
    },
    {
      title: 'Action',
      key: 'action',
      render: (customVideoRequest: ICustomVideoRequest) => {
        const { _id } = customVideoRequest;
        return (
          <Space>
            <Tag
              color="red"
              style={{ cursor: 'pointer' }}
              onClick={() => reject(_id)}
            >
              <StopOutlined />
              {' '}
              Reject
            </Tag>
            <Tag style={{ cursor: 'pointer' }} color="green" onClick={() => approve(customVideoRequest)}>
              <CheckCircleOutlined />
              {' '}
              Approve
            </Tag>
          </Space>
        );
      }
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

export default UserRequestCustomVideoList;
