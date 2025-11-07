import { DeleteOutlined, EditOutlined } from '@ant-design/icons';
import {
  Space, Table, Tag
} from 'antd';
import { useRouter } from 'next/router';
import React from 'react';
import { ICustomVideoRequest } from 'src/interfaces';

interface IProps {
  customVideoRequests: ICustomVideoRequest[];
  searching: boolean;
  total: number;
  pageSize: number;
  remove?: Function;
  onChange(pagination, filters, sorter, extra): Function;
}

const customCell = ({ children, bordered }) => <td style={{ border: bordered ? '1px solid #f4f4f4' : 'none' }}>{children}</td>;

function CustomVideoRequestList({
  customVideoRequests,
  searching,
  total,
  pageSize,
  onChange,
  remove = () => {}
}: IProps) {
  const router = useRouter();
  const columns = [
    {
      title: '#',
      dataIndex: 'index',
      key: 'index',
      render: (index) => <span>{index + 1}</span>
    },
    {
      title: 'Title',
      dataIndex: 'title',
      key: 'title',
      render: (title: string) => <span>{title || ''}</span>
    },
    {
      title: 'Description',
      dataIndex: 'description',
      key: 'description',
      render: (description: string) => <span>{description || ''}</span>
    },
    {
      title: 'Price',
      dataIndex: 'price',
      key: 'price',
      render: (price: number) => <span>{price || 0}</span>
    },
    {
      title: 'Action',
      key: 'action',
      render: (customVideoRequest: ICustomVideoRequest) => {
        const { _id } = customVideoRequest;
        return (
          <Space>
            <Tag
              color="green"
              style={{ cursor: 'pointer' }}
              onClick={() => router.push({
                pathname: '/account/performer/custom-video/update',
                query: { id: customVideoRequest._id }
              }, `/account/performer/custom-video/${customVideoRequest._id}/update`)}
            >
              <EditOutlined />
            </Tag>
            <Tag style={{ cursor: 'pointer' }} color="red" onClick={() => remove(_id)}>
              <DeleteOutlined />
            </Tag>
          </Space>
        );
      }
    }
  ] as any;
  const dataSource = customVideoRequests.map((p, index) => ({ ...p, key: p._id, index }));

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

export default CustomVideoRequestList;
