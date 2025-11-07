import { ArrowLeftOutlined } from '@ant-design/icons';
import { getResponseError } from '@lib/utils';
import {
  Divider,
  Layout,
  message,
  PageHeader
} from 'antd';
import classNames from 'classnames';
import moment from 'moment';
import dynamic from 'next/dynamic';
import Head from 'next/head';
import Router from 'next/router';
import React, { useEffect, useMemo, useState } from 'react';
import { connect } from 'react-redux';
import {
  IUIConfig
} from 'src/interfaces';
import { performerService } from 'src/services';

import s from './index.module.less';

// import { PerformerMonthlyStatsChart } from '../../../src/components/performer/charts/performer-monthly-stats-chart';

const PerformerMonthlyStatsChart = dynamic(() => import('@components/performer/charts/performer-monthly-stats-chart').then((mod) => mod.PerformerMonthlyStatsChart), { ssr: false });

interface IProps {
  ui: IUIConfig;
}

interface Stats {
  totalEarning: number,
  totalPhotos: number,
  totalProducts: number,
  totalVideos: number,
  totalTips: number,
  totalStreamingTime: number,
  month: number,
  year: number,
}

function getLable(stat: Stats) {
  return `${stat.month}-${stat.year}`;
}

function MonthStats({ ui }: IProps) {
  const [data, setData] = useState<Stats[]>();
  const [loading, setLoading] = useState(true);

  const getStatsForLast12Months = async () => {
    try {
      const resp = await performerService.getStatsForLast12Months();

      // 12 month
      const current = moment().add(1, 'months');
      let startMonth = moment().add(-11, 'months');

      const results = [];

      while (startMonth.isBefore(current) && current) {
        // check and get in data response
        // eslint-disable-next-line no-loop-func
        const currentMonthData = resp.data.find((d: any) => d.month === (startMonth.month() + 1) && d.year === startMonth.year());
        if (currentMonthData) {
          results.push(currentMonthData);
        } else {
          results.push({
            totalEarning: 0,
            totalPhotos: 0,
            totalProducts: 0,
            totalVideos: 0,
            month: startMonth.month() + 1,
            year: startMonth.year()
          });
        }

        startMonth = startMonth.add(1, 'month');
      }

      setData(results);
    } catch (e) {
      message.error(getResponseError(e));
    } finally {
      setLoading(false);
    }
  };

  const tipStats = useMemo(() => (data ? data.map((stat) => ({
    label: getLable(stat),
    value: stat.totalTips || 0,
    type: 'Total Tips'
  })) : []), [data]);

  const timeStats = useMemo(() => (data ? data.map((stat) => ({
    label: getLable(stat),
    value: Math.round((stat.totalStreamingTime || 0) / 1000),
    type: 'Total Streaming Time'
  })) : []), [data]);

  const earningStats = useMemo(() => (data ? data.map((stat) => ({
    label: getLable(stat),
    value: stat.totalEarning || 0,
    type: 'Total Earnings'
  })) : []), [data]);

  const productStats = useMemo(() => (data ? data.map((stat) => ({
    label: getLable(stat),
    value: stat.totalProducts,
    type: 'New Products'
  })) : []), [data]);

  const totalVideos = useMemo(() => (data ? data.map((stat) => ({
    label: getLable(stat),
    value: stat.totalVideos,
    type: 'New Videos'
  })) : []), [data]);

  const totalPhotos = useMemo(() => (data ? data.map((stat) => ({
    label: getLable(stat),
    value: stat.totalPhotos,
    type: 'New Photos'
  })) : []), [data]);

  useEffect(() => {
    getStatsForLast12Months();
  }, []);

  return (
    <Layout>
      <Head>
        <title>
          {' '}
          {ui && ui.siteName}
          {' '}
          | Monthly Trends
        </title>
      </Head>
      <div className={classNames('main-container', s['monthly-trends-page'])}>
        <PageHeader onBack={() => Router.back()} backIcon={<ArrowLeftOutlined />} title="Monthly Trends" />
        <Divider />
        {!loading && data && (
          <>
            <PerformerMonthlyStatsChart stats={[...tipStats, ...timeStats]} />

            <div className={s['mg-30']} />
            <PerformerMonthlyStatsChart stats={earningStats} />

            <div className={s['mg-30']} />
            <PerformerMonthlyStatsChart stats={[...productStats, ...totalVideos, ...totalPhotos]} />
          </>
        )}
      </div>
    </Layout>
  );
}

const mapStates = (state: any) => ({
  ui: { ...state.ui }
});

MonthStats.authenticate = true;
export default connect(mapStates)(MonthStats);
