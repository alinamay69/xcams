import { formatMessage } from '@components/translation/FormatTranslation';
import { Table } from 'antd';
import React from 'react';
import { IPerformer } from 'src/interfaces';
import { converDuration } from 'src/lib';

interface IProps {
  data: IPerformer[];
  searching: boolean;
  pageSize: number;
  total: number;
  onChange(pagination, filters, sorter, extra): Function;
}

function StudioModelStatsTable({
  data,
  searching,
  total,
  pageSize,
  onChange
}: IProps) {
  const columns = [
    {
      title: formatMessage('username'),
      key: 'username',
      dataIndex: 'username'
    },
    {
      title: formatMessage('totalFavorite'),
      key: 'totalFavorite',
      render: (record) => record?.stats?.favorites || 0
    },
    {
      title: formatMessage('totalGalleries'),
      key: 'totalGalleries',
      render: (record) => record?.stats?.totalGalleries || 0
    },
    {
      title: formatMessage('totalPhotos'),
      key: 'totalPhotos',
      render: (record) => record?.stats?.totalPhotos || 0
    },
    {
      title: formatMessage('totalProducts'),
      key: 'totalProducts',
      render: (record) => record?.stats?.totalProducts || 0
    },
    {
      title: formatMessage('username'),
      key: 'totalVideos',
      render: (record) => record?.stats?.totalVideos || 0
    },
    {
      title: formatMessage('totalStreamTime'),
      key: 'totalStreamTime',
      render: (record) => converDuration(record?.stats?.totalStreamTime || 0)
    },
    {
      title: formatMessage('totalEarned'),
      key: 'totalTokenEarned',
      render: (record) => record?.stats?.totalTokenEarned
    },
    {
      title: formatMessage('status'),
      dataIndex: 'status',
      key: 'status',
      render: (status) => <span style={{ textTransform: 'capitalize' }}>{status}</span>
    }
  ];
  const dataSource = data.map((d) => ({ ...d, key: d._id }));
  return (
    <Table
      dataSource={dataSource}
      columns={columns}
      loading={searching}
      pagination={{ pageSize, total }}
      onChange={onChange}
      scroll={{ x: true }}
    />
  );
}
export default StudioModelStatsTable;
