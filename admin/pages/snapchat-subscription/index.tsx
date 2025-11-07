import withPrivileges from '@components/auth/privileges';
import { BreadcrumbComponent } from '@components/common/breadcrumb';
import Page from '@components/common/layout/page';
import { SearchFilter } from '@components/common/search-filter';
import { TableListSnapchatSubscription } from '@components/snapchat-subscription/table-list-snapchat-suscription';
import { getResponseError, PRIVILEGES } from '@lib/utils';
import { snapchatSubscriptionService } from '@services/snapchat-subscription.service';
import { message } from 'antd';
import Head from 'next/head';
import { PureComponent } from 'react';
import { ISubscription } from 'src/interfaces';

interface IProps {}
interface IStates {
  snapchatSubscriptionList: ISubscription[];
  loading: boolean;
  pagination: {
    pageSize: number;
    current: number;
    total: number;
  };
  sort: string;
  sortBy: string;
  filter: {};
}

class SubscriptionPage extends PureComponent<IProps, IStates> {
  constructor(props: IProps) {
    super(props);
    this.state = {
      snapchatSubscriptionList: [],
      loading: false,
      pagination: {
        pageSize: 10,
        current: 1,
        total: 0
      },
      sort: 'desc',
      sortBy: 'updatedAt',
      filter: {}
    };
  }

  componentDidMount() {
    this.getData();
  }

  async handleFilter(values) {
    const { filter } = this.state;
    await this.setState({ filter: { ...filter, ...values } });
    this.getData();
  }

  async handleTabChange(data, _filter, sorter) {
    const { pagination } = this.state;
    const sort = sorter?.order === 'ascend' ? 'asc' : 'desc';
    const sortBy = sorter?.field || 'updatedAt';
    await this.setState({
      pagination: { ...pagination, current: data.current },
      sort,
      sortBy
    });
    this.getData();
  }

  async getData() {
    const {
      filter, sort, sortBy, pagination
    } = this.state;
    try {
      this.setState({ loading: true });
      const resp = await snapchatSubscriptionService.search({
        ...filter,
        sort,
        sortBy,
        limit: pagination.pageSize,
        offset: (pagination.current - 1) * pagination.pageSize
      });
      this.setState({
        loading: false,
        snapchatSubscriptionList: resp.data.data,
        pagination: { ...pagination, total: resp.data.total }
      });
    } catch (error) {
      message.error(getResponseError(await error) || 'An error occured. Please try again.');
      this.setState({ loading: false });
    }
  }

  render() {
    const { snapchatSubscriptionList, pagination, loading } = this.state;
    return (
      <>
        <Head>
          <title>Subscription History</title>
        </Head>
        <BreadcrumbComponent breadcrumbs={[{ title: 'Subscription History' }]} />
        <Page>
          <SearchFilter searchWithPerformer onSubmit={this.handleFilter.bind(this)} />
          <div style={{ marginBottom: '20px' }} />
          <TableListSnapchatSubscription
            dataSource={snapchatSubscriptionList}
            pagination={{ ...pagination, showSizeChanger: false }}
            loading={loading}
            onChange={this.handleTabChange.bind(this)}
            rowKey="_id"
          />
        </Page>
      </>
    );
  }
}

export default withPrivileges(SubscriptionPage, [PRIVILEGES.SNAPCHAT_SUBSCRIPTION]);
