import { FormatTranslation } from '@components/translation/FormatTranslation';
import { getStudioEarning } from '@redux/studio/actions';
import {
  Col,
  DatePicker,
  Row,
  Select,
  Space,
  Statistic
} from 'antd';
import dynamic from 'next/dynamic';
import { PureComponent } from 'react';
import { connect } from 'react-redux';
import { ISearch } from 'src/interfaces';
import { IEarning } from 'src/interfaces/earning';
import { getSearchData } from 'src/lib';

import style from './index.module.less';

const PageTitle = dynamic(() => import('@components/common/page-title'));
const PageHeader = dynamic(() => import('@components/common/layout/page-header'));
const EarningHistoryTable = dynamic(() => import('@components/performer/earning-history-table'), { ssr: false });

const Option = Select;
interface IProps {
  data: IEarning[];
  // error: any;
  stats: any;
  // studio: IStudio;
  total: number;
  searching: boolean;
  success: boolean;
  getStudioEarning: Function;
}

interface IStates extends ISearch {
  fromDate?: string;
  toDate?: string;
  payoutStatus?: string;
}

class PerformerProductsPage extends PureComponent<IProps, IStates> {
  static authenticate = 'studio';

  static layout = 'primary';

  constructor(props: IProps) {
    super(props);
    this.state = {
      limit: 10,
      offset: 0,
      sortBy: 'createdAt',
      sort: 'desc',
      payoutStatus: ''
    };
  }

  componentDidMount() {
    const { getStudioEarning: dispatchGetStudioEarning } = this.props;
    dispatchGetStudioEarning(this.state);
  }

  componentDidUpdate(_, prevStates: IStates) {
    const { getStudioEarning: dispatchGetStudioEarning } = this.props;
    if (prevStates !== this.state) {
      dispatchGetStudioEarning(this.state);
    }
  }

  onChange(pagination, filters, sorter) {
    const oldState = this.state;
    this.setState(getSearchData(pagination, filters, sorter, oldState));
  }

  setDateRanger(_, dateStrings: string[]) {
    if (!dateStrings[0] && !dateStrings[1]) {
      this.setState({
        toDate: null,
        fromDate: null,
        sortBy: 'createdAt',
        sort: 'desc'
      });
      return;
    }

    if (!dateStrings[0] || !dateStrings[1]) return;
    this.setState({ fromDate: new Date(dateStrings[0]).toISOString(), toDate: new Date(dateStrings[1]).toISOString() });
  }

  filterByStatus(status: string) {
    this.setState({ payoutStatus: status });
  }

  render() {
    const {
      data,
      searching,
      total,
      // studio,
      stats,
      success
    } = this.props;
    const { limit, payoutStatus } = this.state;
    const statuses = [
      {
        key: 'pending',
        text: <FormatTranslation id="common:pending" />
      },
      {
        key: 'approved',
        text: <FormatTranslation id="common:approved" />
      },
      {
        key: 'rejected',
        text: <FormatTranslation id="common:rejected" />
      },
      {
        key: 'done',
        text: <FormatTranslation id="common:paid" />
      }
    ];
    return (
      <div className={style['earning-history-page']}>
        <PageTitle id="common:earning" />
        <PageHeader title={<FormatTranslation id="common:myEarning" />} />
        <Row className="ant-page-header">
          <Col md={6} xs={24}>
            <div>
              <DatePicker.RangePicker
                disabledDate={() => searching}
                onCalendarChange={this.setDateRanger.bind(this)}
              />
            </div>
          </Col>
          {statuses.length ? (
            <Col md={8} xs={24}>
              <Select<string>
                style={{ width: '90%' }}
                onSelect={(val) => this.filterByStatus(val)}
                placeholder={<FormatTranslation id="common:selectStatus" />}
                value={payoutStatus}
              >
                <Option value=""><FormatTranslation id="common:allPayoutStatus" /></Option>
                {statuses.map((s) => (
                  <Option key={s.key} value={s.key}>
                    {s.text || s.key}
                  </Option>
                ))}
              </Select>
            </Col>
          ) : null}
          <Col md={10} xs={24}>
            {success && stats && (
            <Space size="large">
              <Statistic
                title={(
                  <span>
                    <FormatTranslation id="common:tokensReceived" />
                    [
                    <FormatTranslation id="common:studio" />
                    +
                    <FormatTranslation id="common:model" />
                    ]
                  </span>
                )}
                value={stats.data?.studioToModelTotalGrossPrice}
                precision={2}
              />
              <Statistic
                title={<FormatTranslation id="common:studioShareOfTokens" />}
                value={(stats.data?.studioToModelTotalGrossPrice || 0) - (stats.data?.studioToModelTotalNetPrice || 0)}
                precision={2}
              />
              <Statistic
                title={<FormatTranslation id="common:modelShareOfTokens" />}
                value={stats.data?.studioToModelTotalNetPrice}
                precision={2}
              />
              <Statistic
                title={<FormatTranslation id="common:paidTokens" />}
                value={stats.data?.paidPrice || 0}
                precision={2}
              />
              <Statistic
                title={<FormatTranslation id="common:unpaidTokens" />}
                value={stats.data?.studioToModelTotalUnpaidGrossPrice}
                precision={2}
              />
            </Space>
            )}
          </Col>
        </Row>
        <EarningHistoryTable
          earnings={data}
          searching={searching}
          total={total}
          pageSize={limit}
          onChange={this.onChange.bind(this)}
          role_data="studio"
        />
      </div>
    );
  }
}

const mapStateToProps = (state) => ({
  ...state.studio.earning,
  studio: state.studio.current
});
const mapDispatch = { getStudioEarning };
export default connect(mapStateToProps, mapDispatch)(PerformerProductsPage);
