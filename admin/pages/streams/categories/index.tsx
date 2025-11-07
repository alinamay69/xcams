import {
  DeleteOutlined,
  DownOutlined,
  EditOutlined,
  HomeOutlined,
  TranslationOutlined
} from '@ant-design/icons';
import withPrivileges from '@components/auth/privileges';
import Page from '@components/common/layout/page';
import { formatDate } from '@lib/date';
import { PRIVILEGES } from '@lib/utils';
import { categoryService } from '@services/category-service';
import {
  Breadcrumb, Button, Dropdown, Menu, message, Table
} from 'antd';
import Head from 'next/head';
import Link from 'next/link';
import { PureComponent } from 'react';

interface IProps {}

class Categories extends PureComponent<IProps> {
  state = {
    pagination: {} as any,
    searching: false,
    list: [],
    limit: 10,
    filter: {} as any,
    sortBy: 'ordering',
    sort: 'asc'
  };

  componentDidMount() {
    this.search();
  }

  handleTableChange = (pagination, filters, sorter) => {
    const pager = { ...this.state.pagination };
    pager.current = pagination.current;
    this.setState({
      pagination: pager,
      sortBy: sorter.field || 'ordering',
      // eslint-disable-next-line no-nested-ternary
      sort: sorter.order ? (sorter.order === 'descend' ? 'desc' : 'asc') : 'desc'
    });
    this.search(pager.current);
  };

  async search(page = 1) {
    const {
      filter, limit, sort, sortBy, pagination
    } = this.state;
    try {
      await this.setState({ searching: true });
      const resp = await categoryService.search({
        ...filter,
        limit,
        offset: (page - 1) * limit,
        sort,
        sortBy
      });
      await this.setState({
        searching: false,
        list: resp.data.data,
        pagination: {
          ...pagination,
          total: resp.data.total,
          pageSize: limit
        }
      });
    } catch (e) {
      message.error('An error occurred, please try again!');
      await this.setState({ searching: false });
    }
  }

  async deleteCategory(id: string) {
    if (!window.confirm('Are you sure you want to delete this category?')) {
      return;
    }
    try {
      await categoryService.delete(id);
      message.success('Deleted successfully');
      await this.search(this.state.pagination.current);
    } catch (e) {
      const err = (await Promise.resolve(e)) || {};
      message.error(err.message || 'An error occurred, please try again!');
    }
  }

  render() {
    const { list, searching, pagination } = this.state;
    const columns = [
      {
        title: 'Name',
        dataIndex: 'name',
        sorter: true,
        render(data, record) {
          return (
            <Link
              href={{
                pathname: '/streams/categories/update',
                query: {
                  id: record._id
                }
              }}
            >
              <a style={{ fontWeight: 'bold' }}>{record.name}</a>
            </Link>
          );
        }
      },
      {
        title: 'Ordering',
        dataIndex: 'ordering',
        sorter: true,
        render(ordering: number) {
          return <span>{ordering}</span>;
        }
      },
      {
        title: 'Last update',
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
          <Dropdown
            overlay={(
              <Menu>
                <Menu.Item key="edit">
                  <Link
                    href={{
                      pathname: '/streams/categories/update',
                      query: { id }
                    }}
                    as={`/streams/categories/update?id=${id}`}
                  >
                    <span>
                      <EditOutlined />
                      {' '}
                      Update
                    </span>
                  </Link>
                </Menu.Item>
                <Menu.Item key="edit">
                  <Link
                    href={{
                      pathname: '/streams/categories/translation',
                      query: { id }
                    }}
                    as={`/streams/categories/translation?id=${id}`}
                  >
                    <a>
                      <TranslationOutlined />
                      {' '}
                      Translate
                    </a>
                  </Link>
                </Menu.Item>
                <Menu.Item
                  key="delete"
                  onClick={this.deleteCategory.bind(this, id)}
                >
                  <span>
                    <DeleteOutlined />
                    {' '}
                    Delete
                  </span>
                </Menu.Item>
              </Menu>
              )}
          >
            <Button>
              Actions
              {' '}
              <DownOutlined />
            </Button>
          </Dropdown>
        )
      }
    ];
    return (
      <>
        <Head>
          <title>Categories</title>
        </Head>
        <div style={{ marginBottom: '16px' }}>
          <Breadcrumb>
            <Breadcrumb.Item href="/">
              <HomeOutlined />
            </Breadcrumb.Item>
            <Breadcrumb.Item>Categories</Breadcrumb.Item>
          </Breadcrumb>
        </div>
        <Page>
          <div style={{ marginBottom: '20px' }} />
          <Table
            dataSource={list}
            columns={columns}
            rowKey="_id"
            loading={searching}
            pagination={pagination}
            onChange={this.handleTableChange.bind(this)}
          />
        </Page>
      </>
    );
  }
}

export default withPrivileges(Categories, [PRIVILEGES.STREAM_CATEGORIES]);
