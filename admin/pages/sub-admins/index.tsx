import { EditOutlined, ToolOutlined } from '@ant-design/icons';
import withPrivileges from '@components/auth/privileges';
import { BreadcrumbComponent, DropdownAction } from '@components/common';
import Page from '@components/common/layout/page';
// import { SearchFilter } from '@components/user/search-filter';
import { formatDate } from '@lib/date';
import { PRIVILEGES } from '@lib/utils';
import { userService } from '@services/user.service';
import {
  message, Table, Tag
} from 'antd';
import Head from 'next/head';
import Link from 'next/link';
import { PureComponent } from 'react';

interface IProps {
  status: string
}

class SubAdmins extends PureComponent<IProps> {
  static async getInitialProps(ctx) {
    return ctx.query;
  }

  state = {
    pagination: {} as any,
    searching: false,
    list: [],
    limit: 10,
    filter: {} as any,
    sortBy: 'updatedAt',
    sort: 'desc'
  };

  async componentDidMount() {
    const { status } = this.props;
    if (status) {
      await this.setState({ filter: { status } });
    }
    this.search();
  }

  async handleTableChange(pagination, filters, sorter) {
    const pager = { ...pagination };
    pager.current = pagination.current;

    await this.setState({
      pagination: pager,
      sortBy: sorter.field || 'updatedAt',
      // eslint-disable-next-line no-nested-ternary
      sort: sorter.order ? (sorter.order === 'descend' ? 'desc' : 'asc') : 'desc'
    });
    this.search(pager.current);
  }

  // async handleFilter(values) {
  //   const { filter } = this.state;
  //   await this.setState({ filter: { ...filter, ...values } });
  //   this.search();
  // }

  async search(page = 1) {
    const {
      limit, filter,
      sort,
      sortBy, pagination
    } = this.state;

    try {
      await this.setState({ searching: true });
      const resp = await userService.search({
        limit,
        offset: (page - 1) * limit,
        ...filter,
        sort,
        sortBy,
        role: 'sub_admin'
      });

      this.setState({
        searching: false,
        list: resp.data.data,
        pagination: {
          ...pagination,
          total: resp.data.total
        }
      });
    } catch (e) {
      message.error('An error occurred, please try again!');
      this.setState({ searching: false });
    }
  }

  render() {
    const { list, searching, pagination } = this.state;
    const columns = [
      {
        title: 'Username',
        dataIndex: 'username'
      },
      {
        title: 'Email address',
        dataIndex: 'email'
      },
      {
        title: 'Roles',
        dataIndex: 'roles',
        render(roles: any) {
          return roles && roles.map((role) => <Tag color="blue">{role}</Tag>);
        }
      },
      {
        title: 'Status',
        dataIndex: 'status',
        render(status) {
          switch (status) {
            case 'active':
              return <Tag color="green">Active</Tag>;
            case 'inactive':
              return <Tag color="red">Inactive</Tag>;
            case 'pending-email-confirmation':
              return <Tag color="default">Pending</Tag>;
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
        title: '#',
        dataIndex: '_id',
        render(id: string) {
          return (
            <DropdownAction
              menuOptions={[
                {
                  key: 'update',
                  children: (
                    <Link
                      href={{
                        pathname: '/sub-admins/update',
                        query: { id }
                      }}
                      as={`/sub-admins/update?id=${id}`}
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
                  key: 'privileges',
                  children: (
                    <Link
                      href={{
                        pathname: '/sub-admins/privileges',
                        query: { userId: id }
                      }}
                      as={`/sub-admins/privileges?userId=${id}`}
                    >
                      <a>
                        <ToolOutlined />
                        {' '}
                        Privileges
                      </a>
                    </Link>
                  )
                }
              ]}
            />
          );
        }
      }
    ];

    return (
      <>
        <Head>
          <title>Sub Admins</title>
        </Head>
        <Page>
          <BreadcrumbComponent
            breadcrumbs={[{ title: 'Sub Admins', href: '/sub-admins' }]}
          />
          {/* <SearchFilter onSubmit={this.handleFilter.bind(this)} /> */}
          <Table
            dataSource={list}
            columns={columns}
            rowKey="_id"
            loading={searching}
            pagination={{ ...pagination, showSizeChanger: false }}
            onChange={this.handleTableChange.bind(this)}
          />
        </Page>
      </>
    );
  }
}

export default withPrivileges(SubAdmins, [PRIVILEGES.SUB_ADMINS]);
