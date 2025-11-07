import { getEarning } from '@redux/performer/actions';
import {
  Col,
  DatePicker,
  Row,
  Select,
  Space,
  Statistic
} from 'antd';
import dynamic from 'next/dynamic';
import useTranslation from 'next-translate/useTranslation';
import { useEffect, useState } from 'react';
import { connect } from 'react-redux';
import { IPerformer } from 'src/interfaces';
import { IEarning } from 'src/interfaces/earning';
import { getSearchData } from 'src/lib';

import style from './index.module.less';

const PageTitle = dynamic(() => import('@components/common/page-title'));
const PageHeader = dynamic(() => import('@components/common/layout/page-header'));
const EarningIndependentTable = dynamic(() => import('@components/performer/earning-independent-table'), { ssr: false });
const EarningStudioOperatedTable = dynamic(() => import('@components/performer/earning-studio-operated-table'), { ssr: false });

const Option = Select;

interface IProps {
  data: IEarning[];
  stats: any;
  performer: IPerformer;
  total: number;
  searching: boolean;
  success: boolean;
  getEarning: Function;
}

function PerformerProductsPage({
  data,
  stats,
  performer,
  total,
  searching,
  success,
  getEarning: dispatchGetEarning
}: IProps) {
  const [query, setQuery] = useState({
    toDate: null,
    fromDate: null,
    limit: 10,
    offset: 0,
    sortBy: 'createdAt',
    sort: 'desc'
  });
  const [payoutStatus, setPayoutStatus] = useState('');
  const { t } = useTranslation();
  const statuses = [
    {
      key: 'pending',
      text: t('common:pending')
    },
    {
      key: 'approved',
      text: t('common:approved')
    },
    {
      key: 'rejected',
      text: t('common:rejected')
    },
    {
      key: 'done',
      text: t('common:paid')
    }
  ];

  useEffect(() => {
    dispatchGetEarning(query);
  }, [query]);

  useEffect(() => {
    dispatchGetEarning({
      ...query,
      payoutStatus
    });
  }, [payoutStatus]);

  const onChange = (pagination, filters, sorter) => {
    const oldState = { ...query };
    setQuery(getSearchData(pagination, filters, sorter, oldState));
  };

  const setDateRanger = (_, dateStrings: string[]) => {
    if (!dateStrings[0] && !dateStrings[1]) {
      setQuery({
        ...query,
        toDate: null,
        fromDate: null,
        sortBy: 'createdAt',
        sort: 'desc'
      });
      return;
    }

    if (!dateStrings[0] || !dateStrings[1]) return;
    setQuery({
      ...query,
      fromDate: new Date(dateStrings[0]).toISOString(),
      toDate: new Date(dateStrings[1]).toISOString()
    });
  };

  const filterByStatus = (status: string) => {
    setPayoutStatus(status);
  };
  return (
    <div className={style['earning-history-page']}>
      <PageTitle title={t('common:earning')} />
      <PageHeader title={t('common:myEarning')} />
      <Row className={style['ant-page-header']}>
        <Col md={6} xs={24}>
          <div>
            <DatePicker.RangePicker
              disabledDate={() => searching}
              onCalendarChange={setDateRanger}
            />
          </div>
        </Col>
        {statuses.length ? (
          <Col md={8} xs={24}>
            <Select<string>
              style={{ width: '90%' }}
              onSelect={(val) => filterByStatus(val)}
              placeholder={t('common:selectStatus')}
              value={payoutStatus}
            >
              <Option value="">{t('common:allPayoutStatus')}</Option>
              {statuses.map((s) => (
                <Option key={s.key} value={s.key}>
                  {s.text || s.key}
                </Option>
              ))}
            </Select>
          </Col>
        ) : null}
        <Col md={10} xs={24}>
          {
              performer.studioId
                ? success && stats && (
                  <Space size="large">
                    <Statistic
                      title={t('common:modelTokensReceived')}
                      value={stats.data?.studioToModelTotalNetPrice}
                      precision={2}
                    />
                    <Statistic
                      title={t('common:paidTokens')}
                      value={stats.data?.paidPrice}
                      precision={2}
                    />
                    <Statistic
                      title={t('common:unpaidTokens')}
                      value={stats.data?.studioToModelTotalUnpaidNetPrice}
                      precision={2}
                    />
                  </Space>
                ) : success && stats && (
                  <Space size="large">
                    <Statistic
                      title={t('common:modelTokensReceived')}
                      value={stats.data?.remainingPrice}
                      precision={2}
                    />
                    <Statistic
                      title={t('common:paidTokens')}
                      value={stats.data?.paidPrice}
                      precision={2}
                    />
                    <Statistic
                      title={t('common:unpaidTokens')}
                      value={stats.data?.remainingPrice}
                      precision={2}
                    />
                  </Space>
                )
            }

        </Col>
      </Row>
      {
          performer.studioId
            ? (
              <EarningStudioOperatedTable
                earnings={data}
                searching={searching}
                total={total}
                pageSize={query.limit}
                onChange={onChange.bind(this)}
                role_data="model"
              />

            ) : (
              <EarningIndependentTable
                earnings={data}
                searching={searching}
                total={total}
                pageSize={query.limit}
                onChange={onChange.bind(this)}
                role_data="model"
              />
            )
        }
    </div>
  );
}

PerformerProductsPage.authentica = true;
PerformerProductsPage.layout = 'primary';

const mapStateToProps = (state) => ({
  ...state.performer.earning,
  performer: state.performer.current
});
const mapDispatch = { getEarning };
export default connect(mapStateToProps, mapDispatch)(PerformerProductsPage);
