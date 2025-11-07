import {
  DeleteOutlined, EditOutlined
} from '@ant-design/icons';
import { DropdownAction } from '@components/common/dropdown-action';
import { formatDate } from '@lib/date';
import { Table } from 'antd';
import Router from 'next/router';
import { PureComponent } from 'react';
import { IReportCategory } from 'src/interfaces';

interface IProps {
  dataSource: IReportCategory[];
  pagination: {};
  rowKey: string;
  loading: boolean;
  onChange: Function;
  deleteCategory: Function;
}

export class TableListReportCategory extends PureComponent<IProps> {
  render() {
    const { deleteCategory } = this.props;
    const columns = [
      {
        title: 'Title',
        dataIndex: 'title'
      },
      {
        title: 'Slug',
        dataIndex: 'slug',
        render(slug: String) {
          return <span>{slug}</span>;
        }
      },
      {
        title: 'Description',
        dataIndex: 'description',
        sorter: true,
        render(description: string) {
          return <span>{description}</span>;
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
        render: (data, records) => (
          <DropdownAction
            menuOptions={[
              {
                key: 'update',
                name: 'Update',
                onClick: () => Router.push({
                  pathname: '/report-content/update-report-category',
                  query: { id: records._id }
                }),
                children: <EditOutlined />
              },
              {
                key: 'delete',
                name: 'Delete',
                onClick: deleteCategory.bind(this, records._id),
                children: <DeleteOutlined />
              }
            ]}
          />
        )
      }
    ];
    const {
      dataSource, rowKey, loading, pagination, onChange
    } = this.props;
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
}
