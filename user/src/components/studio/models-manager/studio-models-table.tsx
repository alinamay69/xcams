import { formatMessage, FormatTranslation } from '@components/translation/FormatTranslation';
import {
  Button, Table, TableProps,
  Tag
} from 'antd';
import React from 'react';
import { IPerformer } from 'src/interfaces';
import { getAge } from 'src/lib';

interface IProps extends TableProps<IPerformer> {
  placeholderAvatarUrl?: string;
  update: Function;
}

function StudioModelsTable({
  dataSource,
  loading,
  pagination,
  update,
  onChange,
  placeholderAvatarUrl = '/no-avatar.png'
}: IProps) {
  const columns = [
    {
      title: formatMessage('avatar'),
      key: 'avatar',
      dataIndex: 'avatar',
      render(avatar: string) {
        return (
          <img
            src={avatar || placeholderAvatarUrl}
            style={{ width: '100px ' }}
            alt=""
          />
        );
      }
    },
    {
      title: formatMessage('email'),
      key: 'email',
      dataIndex: 'email'
    },
    {
      title: 'Username',
      key: 'username',
      dataIndex: 'username'
    },
    {
      title: formatMessage('age'),
      key: 'age',
      dataIndex: 'dateOfBirth',
      render: (dateOfBirth) => getAge(dateOfBirth)
    },
    {
      title: formatMessage('gender'),
      key: 'gender',
      dataIndex: 'gender'
    },
    {
      title: formatMessage('country'),
      key: 'country',
      dataIndex: 'country'
    },
    {
      title: formatMessage('status'),
      key: 'status',
      dataIndex: 'status',
      render(status: string) {
        switch (status) {
          case 'active':
            return <Tag color="green"><FormatTranslation id="common:active" /></Tag>;
          case 'inactive':
            return <Tag color="Red"><FormatTranslation id="common:inactive" /></Tag>;
          case 'pending':
            return <Tag color="orange"><FormatTranslation id="common:pending" /></Tag>;
          default:
            return <Tag color="orange"><FormatTranslation id="common:pending" /></Tag>;
        }
      }
    },
    {
      title: formatMessage('actions'),
      key: 'actions',
      render: (record: IPerformer) => (
        <Button type="primary" onClick={() => update(record)}>
          {
            // eslint-disable-next-line react/destructuring-assignment
            record.status === 'active' ? <FormatTranslation id="common:inactive" /> : <FormatTranslation id="common:active" />
          }
        </Button>
      )
    }
  ];
  return (
    <Table
      dataSource={dataSource}
      columns={columns}
      loading={loading}
      pagination={pagination}
      onChange={onChange}
      scroll={{ x: true }}
      rowKey={(record) => record._id}
    />
  );
}

export default StudioModelsTable;
