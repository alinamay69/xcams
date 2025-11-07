import { DeleteOutlined, EditOutlined } from '@ant-design/icons';
import { DropdownAction } from '@components/common/dropdown-action';
import { ThumbnailVideo } from '@components/video/thumbnail-video';
import { formatDate } from '@lib/date';
import { Table, Tag, Tooltip } from 'antd';
import Link from 'next/link';

type IProps = {
  dataSource: [];
  rowKey: string;
  loading: boolean;
  pagination: {};
  onChange: Function;
  deleteVideo?: Function;
}

export function TableListReels({
  dataSource, rowKey, loading, pagination, onChange, deleteVideo = () => { }
}: IProps) {
  const columns = [
    {
      title: 'Thumbnail',
      dataIndex: 'thumbnail',
      render(data, record) {
        return <ThumbnailVideo video={record} />;
      }
    },
    {
      title: 'Model',
      dataIndex: 'performer',
      render(data, record) {
        return <span>{record?.performer?.name || record?.performer?.username || 'N/A'}</span>;
      }
    },
    {
      title: 'Title',
      dataIndex: 'title',
      render(title) {
        return (
          <Tooltip title={title}>
            <div style={{
              whiteSpace: 'nowrap', textOverflow: 'ellipsis', overflow: 'hidden', maxWidth: 150
            }}
            >
              {title}
            </div>
          </Tooltip>
        );
      }
    },
    // {
    //   title: 'For sale?',
    //   dataIndex: 'isSaleVideo',
    //   render(isSale: boolean) {
    //     switch (isSale) {
    //       case true:
    //         return <Tag color="green">Y</Tag>;
    //       case false:
    //         return <Tag color="red">N</Tag>;
    //       default: return <Tag color="default">{isSale}</Tag>;
    //     }
    //   }
    // },
    // {
    //   title: 'Scheduled?',
    //   dataIndex: 'isSchedule',
    //   render(isSchedule: boolean) {
    //     switch (isSchedule) {
    //       case true:
    //         return <Tag color="green">Y</Tag>;
    //       case false:
    //         return <Tag color="red">N</Tag>;
    //       default: return <Tag color="default">{isSchedule}</Tag>;
    //     }
    //   }
    // },
    {
      title: 'Status',
      dataIndex: 'status',
      sorter: true,
      render(status: string) {
        switch (status) {
          case 'active':
            return <Tag color="green">Active</Tag>;
          case 'inactive':
            return <Tag color="red">Inactive</Tag>;
          default: return <Tag color="default">{status}</Tag>;
        }
      }
    },
    {
      title: 'Updated on',
      dataIndex: 'updatedAt',
      sorter: true,
      render(date: Date) {
        return <span>{formatDate(date)}</span>;
      }
    },
    {
      title: 'Action',
      dataIndex: '_id',
      render: (id: string) => (

        <DropdownAction
          menuOptions={[
            {
              key: 'update',
              name: 'Update',
              children: (
                <Link
                  href={{
                    pathname: '/reels/update',
                    query: { id }
                  }}
                  as={`//reels/update?id=${id}`}
                >
                  <a>
                    <EditOutlined />
                    {' '}
                    Update
                  </a>
                </Link>
              )
            },
            {
              key: 'delete',
              name: 'Delete',
              children: (
                <span>
                  <DeleteOutlined />
                  {' '}
                  Delete
                </span>
              ),
              onClick: () => deleteVideo(id)
            }
          ]}
        />
      )
    }
  ];
  return (
    <Table
      dataSource={dataSource}
      columns={columns}
      rowKey={rowKey}
      loading={loading}
      pagination={pagination}
      onChange={onChange.bind(this)}
    />
  );
}

export default TableListReels;
