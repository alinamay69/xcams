import withPrivileges from '@components/auth/privileges';
import { BreadcrumbComponent } from '@components/common';
import Page from '@components/common/layout/page';
import { SearchFilter } from '@components/common/search-filter';
import { TableListReportCategory } from '@components/report-category/table-list';
import { PRIVILEGES } from '@lib/utils';
import { reportCategoryService } from '@services/index';
import { message } from 'antd';
import Head from 'next/head';
import { PureComponent } from 'react';

interface IProps {
}

class listReportCategory extends PureComponent<IProps> {
  static async getInitialProps(ctx) {
    return ctx.query;
  }

  state = {
    fetching: false,
    limit: 10,
    offset: 0,
    list: [] as any,
    totalList: 0,
    filter: {} as any,
    sortBy: 'updatedAt',
    sort: 'desc'
  };

  async componentDidMount() {
    this.search();
  }

  async handleTabChange(data, _filter, sorter) {
    const sort = sorter?.order === 'ascend' ? 'asc' : 'desc';
    const sortBy = sorter?.field || 'updatedAt';
    await this.setState({
      offset: data.current - 1,
      sort,
      sortBy
    });
    this.search();
  }

  async handleFilter(values) {
    const { filter } = this.state;
    await this.setState({ filter: { ...filter, ...values } });
    this.search();
  }

  async search() {
    const {
      filter, limit, offset, sortBy, sort
    } = this.state;

    try {
      await this.setState({ fetching: true });
      const resp = await reportCategoryService.search({
        ...filter,
        limit,
        offset: offset * limit,
        sortBy,
        sort
      });

      await this.setState({
        list: resp.data.data,
        totalList: resp.data.total,
        fetching: false
      });
    } catch (e) {
      message.error('An error occurred, please try again!');
      this.setState({ fetching: false });
    }
  }

  async deleteCategory(id: string) {
    if (!window.confirm('Are you sure you want to delete this report category?')) {
      return;
    }

    try {
      await reportCategoryService.delete(id);
      message.success('Deleted successfully');
      await this.search();
    } catch (error) {
      message.error(error.message || 'An error occurred, please try again!');
    }
  }

  render() {
    const { list, totalList, fetching } = this.state;

    return (
      <>
        <Head>
          <title>Report Categories</title>
        </Head>
        <BreadcrumbComponent breadcrumbs={[{ title: 'Report Categories' }]} />
        <Page>
          <SearchFilter
            onSubmit={this.handleFilter.bind(this)}
          />
          <div style={{ marginBottom: '20px' }} />
          <TableListReportCategory
            dataSource={list}
            pagination={{ total: totalList }}
            rowKey="_id"
            loading={fetching}
            onChange={this.handleTabChange.bind(this)}
            deleteCategory={this.deleteCategory.bind(this)}
          />
        </Page>
      </>
    );
  }
}

export default withPrivileges(listReportCategory, [PRIVILEGES.REPORT_CONTENT]);
