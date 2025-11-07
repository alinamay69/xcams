import {
  ArrowLeftOutlined,
  HeartOutlined,
  ShoppingOutlined,
  VideoCameraOutlined,
  WifiOutlined
} from '@ant-design/icons';
import { SearchFilter } from '@components/common/search-filter';
import TableListEarning from '@components/performer/table-earning';
import { formatDate, formatMilisecondsToMinutesAndSeconds } from '@lib/date';
import { getResponseError } from '@lib/utils';
import {
  Col,
  Divider,
  Layout,
  message,
  PageHeader,
  Row,
  Statistic
} from 'antd';
import Head from 'next/head';
import Router from 'next/router';
import { PureComponent } from 'react';
import { connect } from 'react-redux';
import {
  IPerformer,
  IPerformerStats,
  IUIConfig
} from 'src/interfaces';
import { IEarning } from 'src/interfaces/earning';
import { earningService, performerService } from 'src/services';

import s from './index.module.less';
import { currentUserSelector } from "@redux/selectors";

interface IProps {
  ui: IUIConfig;
  user: IPerformer
}
interface IStates {
  loading: boolean;
  earning: IEarning[];
  pagination: {
    total: number;
    current: number;
    pageSize: number;
  };
  stats: IPerformerStats;
  sortBy: string;
  sort: string;
  type: string;
  dateRange: any;
  payoutStatus: string;
  statisticalData: any;
}

class StatisticalPage extends PureComponent<IProps, IStates> {
  static authenticate = true;

  static onlyPerformer = true;

  constructor(props: IProps) {
    super(props);
    this.state = {
      loading: true,
      earning: [],
      pagination: { total: 0, current: 1, pageSize: 10 },
      stats: {} as any,
      sortBy: 'createdAt',
      sort: 'desc',
      type: '',
      dateRange: null,
      payoutStatus: '',
      statisticalData: {} as any
    };
  }

  componentDidMount() {
    this.getStatistical();
    this.getData();
    this.getPerformerStats();
  }

  async handleTabsChange(data) {
    const { pagination } = this.state;
    await this.setState({
      pagination: { ...pagination, current: data.current }
    });
    this.getData();
  }

  async handleFilter(data) {
    const { dateRange } = this.state;
    await this.setState({
      type: data.type || '',
      payoutStatus: data.payoutStatus || '',
      dateRange: {
        ...dateRange,
        fromDate: data.fromDate,
        toDate: data.toDate
      }
    });
    this.getData();
    this.getPerformerStats();
  }

  async getStatistical() {
    try {
      const resp = await performerService.getStatistical();

      this.setState({ statisticalData: resp.data });
    } catch (e) {
      message.error(e);
    } finally {
      this.setState({ loading: false });
    }
  }

  async getData() {
    try {
      const {
        pagination, sort, sortBy, type, dateRange, payoutStatus
      } = this.state;
      const { current, pageSize } = pagination;
      const earning = await earningService.search({
        limit: pageSize,
        offset: (current - 1) * pageSize,
        sort,
        sortBy,
        type,
        fromDate: dateRange?.fromDate || '',
        toDate: dateRange?.toDate || '',
        payoutStatus
      });

      await this.setState({
        earning: earning.data.data,
        pagination: { ...pagination, total: earning.data.total }
      });
    } catch (error) {
      message.error(getResponseError(error));
    } finally {
      this.setState({ loading: false });
    }
  }

  async getPerformerStats() {
    const { type, payoutStatus, dateRange } = this.state;
    const resp = await earningService.stats({
      type: type || '',
      payoutStatus: payoutStatus || '',
      fromDate: dateRange?.fromDate || '',
      toDate: dateRange?.toDate || ''
    });
    this.setState({ stats: resp.data });
  }

  render() {
    const { ui, user } = this.props;
    const {
      loading, earning, pagination, stats, statisticalData
    } = this.state;

    return (
      <Layout>
        <Head>
          <title>
            {' '}
            {ui && ui.siteName}
            {' '}
            | Statistical
          </title>
        </Head>
        <div className={s['performer-analysis-page']}>
          <PageHeader
            onBack={() => Router.back()}
            backIcon={<ArrowLeftOutlined />}
            title="Statistical"
          />
          <Row gutter={24}>
            <Col lg={4} md={4} sm={8} xs={12}>
              <Statistic
                title="Total Favorites"
                value={user?.stats?.favorites}
                valueStyle={{ color: '#ff0f0f' }}
                prefix={<HeartOutlined />}
              />
            </Col>
            <Col lg={4} md={4} sm={8} xs={12}>
              <Statistic
                title="Total Stream Time"
                valueStyle={{ color: '#ff0066' }}
                value={formatMilisecondsToMinutesAndSeconds(user?.stats.totalStreamTime)}
                prefix={<WifiOutlined />}
              />
            </Col>
            <Col lg={4} md={4} sm={8} xs={12}>
              <Statistic
                title="Total Gross Price"
                valueStyle={{ color: '#52c41a' }}
                prefix="$"
                value={stats.totalPrice || 0}
                precision={2}
              />
            </Col>
            <Col lg={4} md={4} sm={8} xs={12}>
              <Statistic
                title="You earned"
                valueStyle={{ color: '#52c41a' }}
                prefix="$"
                value={stats.paidPrice || 0}
                precision={2}
              />
            </Col>
            <Col lg={4} md={4} sm={8} xs={12}>
              <Statistic
                title="Unpaid Balance"
                valueStyle={{ color: '#f97332' }}
                prefix="$"
                value={stats.remainingPrice}
                precision={2}
              />
            </Col>
          </Row>
          <Divider />
          <Row>
            <Col lg={4} md={4} sm={12} xs={24}>
              <Statistic
                title="Total Number Of Items Sold"
                value={statisticalData ? statisticalData?.stats?.totalNumberOfItemsSold : 0}
                valueStyle={{ color: '#7C96AB' }}
                prefix={<ShoppingOutlined />}
              />
            </Col>
            <Col lg={4} md={4} sm={12} xs={24}>
              <Statistic
                title="Total Products Sold"
                value={statisticalData ? statisticalData?.stats?.totalProductsSold : 0}
                valueStyle={{ color: '#7C96AB' }}
                prefix={<ShoppingOutlined />}
              />
            </Col>
            <Col lg={4} md={4} sm={12} xs={24}>
              <Statistic
                title="Total Video Sold"
                value={statisticalData ? statisticalData?.stats?.totalPPVVideoSold : 0}
                valueStyle={{ color: '#7C96AB' }}
                prefix={<ShoppingOutlined />}
              />
            </Col>
            <Col lg={4} md={4} sm={12} xs={24}>
              <Statistic
                title="Total Gallery Sold"
                value={statisticalData ? statisticalData?.stats?.totalPPVGallerySold : 0}
                valueStyle={{ color: '#7C96AB' }}
                prefix={<ShoppingOutlined />}
              />
            </Col>
          </Row>
          <Divider />
          <h2>
            <strong>Earning Report</strong>
            <br />
            <sub>
              Platform Join Date:
              {' '}
              {statisticalData.platformJoinDate && formatDate(statisticalData?.stats?.platformJoinDate)}
            </sub>
          </h2>
          <div className={s['search-filter']}>
            <SearchFilter
              type={[
                { key: '', text: 'All type' },
                { key: 'sale_video', text: 'PPV Purchase' },
                { key: 'physical', text: 'Physical Product' },
                { key: 'digital', text: 'Digital Product' },
                { key: 'stream_private', text: 'Private Show' },
                { key: 'tip', text: 'Tip' }
              ]}
              onSubmit={this.handleFilter.bind(this)}
              dateRange
              searchPayoutStatus
            />
          </div>
          <TableListEarning
            loading={loading}
            dataSource={earning}
            rowKey="_id"
            pagination={{ ...pagination, showSizeChanger: false }}
            onChange={this.handleTabsChange.bind(this)}
          />
        </div>
      </Layout>
    );
  }
}

const mapStates = (state) => ({
  ui: { ...state.ui },
  user: currentUserSelector(state),
});

export default connect(mapStates)(StatisticalPage);
