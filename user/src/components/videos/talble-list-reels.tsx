import { DeleteOutlined, EditOutlined } from '@ant-design/icons';
import { formatDate } from '@lib/date';
import {
  Button, Table, Tag, Tooltip
} from 'antd';
import Link from 'next/link';
import { PureComponent } from 'react';

import ThumbnailVideo from './thumbnail-video';

interface IProps {
  dataSource: [];
  rowKey: string;
  loading: boolean;
  pagination: {};
  onChange: Function;
  onDelete: Function;
}

class TableListReels extends PureComponent<IProps> {
  render() {
    const {
      dataSource,
      rowKey,
      loading,
      pagination,
      onChange,
      onDelete
    } = this.props;
    const columns = [
      {
        title: 'Thumbnail',
        render(record: any) {
          return (
            <Link
              href={{
                pathname: '/videos/[id]',
                query: { id: record._id, data: JSON.stringify(record) }
              }}
              as={`/videos/${record._id}`}
            >
              <a><ThumbnailVideo video={record} /></a>
            </Link>
          );
        }
      },
      {
        title: 'Title',
        dataIndex: 'title',
        render(title: string) {
          return (
            <Tooltip title={title}>
              <div style={{
                maxWidth: 150, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap'
              }}
              >
                <span>{title}</span>
              </div>
            </Tooltip>
          );
        }
      },
      // {
      //   title: t('common:isSchedule'),
      //   dataIndex: 'isSchedule',
      //   render(isSchedule: boolean) {
      //     switch (isSchedule) {
      //       case true:
      //         return <Tag color="green">Y</Tag>;
      //       case false:
      //         return <Tag color="red">N</Tag>;
      //       default: return <Tag color="orange">{isSchedule}</Tag>;
      //     }
      //   }
      // },
      {
        title: 'Status',
        dataIndex: 'status',
        render(status: string) {
          switch (status) {
            case 'active':
              return <Tag color="success">Active</Tag>;
            case 'inactive':
              return <Tag color="orange">Inactive</Tag>;
            default:
              return <Tag color="red">{status}</Tag>;
          }
        }
      },
      {
        title: 'Last Update',
        dataIndex: 'updatedAt',
        sorter: true,
        render(date: Date) {
          return <span>{formatDate(date)}</span>;
        }
      },
      {
        title: 'Actions',
        dataIndex: '_id',
        render: (id: string) => (
          <div style={{ whiteSpace: 'nowrap' }}>
            <Button className="info">
              <Link
                href={{
                  pathname: '/account/performer/my-reels/update',
                  query: { id }
                }}
                as={`/account/performer/my-reels/update?id=${id}`}
              >
                <a>
                  <EditOutlined />
                </a>
              </Link>
            </Button>
            <Button onClick={onDelete.bind(this, id)} className="danger">
              <DeleteOutlined />
            </Button>
          </div>
        )
      }
    ];

    return (
      <div className="table-responsive">
        <Table
          dataSource={dataSource}
          columns={columns}
          rowKey={rowKey}
          loading={loading}
          pagination={pagination}
          onChange={onChange.bind(this)}
        />
      </div>
    );
  }
}

export default (TableListReels);
