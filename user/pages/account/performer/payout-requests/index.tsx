import { getResponseError, getSearchData } from '@lib/utils';
import {
  getPayoutRequest
} from '@redux/performer/actions';
import { Button, message } from 'antd';
import dynamic from 'next/dynamic';
import Router from 'next/router';
import useTranslation from 'next-translate/useTranslation';
import { useEffect, useRef, useState } from 'react';
import { connect } from 'react-redux';
import { PayoutRequestInterface } from 'src/interfaces';

import style from './index.module.less';

const PageTitle = dynamic(() => import('@components/common/page-title'));
const PageHeader = dynamic(() => import('@components/common/layout/page-header'));
const PayoutRequestList = dynamic(() => import('src/components/payout-request/table'), { ssr: false });

interface IProps {
  data: PayoutRequestInterface[];
  total: number;
  error: any;
  searching: boolean;
  getPayoutRequest: Function;
}

function PerformerPayoutRequestPage({
  getPayoutRequest: dispatchGetPayoutRequest,
  error,
  data,
  searching,
  total
}: IProps) {
  const [query, setQuery] = useState({
    limit: 5,
    offset: 0,
    sortBy: 'createdAt',
    sort: 'desc'
  });
  const queryRef = useRef(query);
  const errorRef = useRef(error);
  const { t } = useTranslation();

  useEffect(() => {
    dispatchGetPayoutRequest(query);
  }, []);

  useEffect(() => {
    if (queryRef.current !== query) {
      dispatchGetPayoutRequest(query);
    }

    if (error && error !== errorRef.current) {
      message.error(getResponseError(error));
    }
  }, [query, error]);

  const onChange = (pagination, filters, sorter) => {
    setQuery(getSearchData(pagination, filters, sorter, query));
  };
  return (
    <div className={style['payout-request-page']}>
      <PageTitle title={t('common:payoutRequest')} />
      <PageHeader title={t('common:payoutRequest')} />
      <div className="ant-page-header">
        <Button
          type="primary"
          onClick={() => Router.push('/account/performer/payout-requests/create')}
        >
          {t('common:createNewPayoutRequest')}
        </Button>
      </div>
      <PayoutRequestList
        payouts={data}
        searching={searching}
        total={total}
        onChange={onChange.bind(this)}
        pageSize={query.limit}
      />
    </div>
  );
}

PerformerPayoutRequestPage.authenticate = true;
PerformerPayoutRequestPage.layout = 'primary';

const mapStateToProps = (state) => ({
  ...state.performer.payout
});

const mapDispatch = { getPayoutRequest };

export default connect(mapStateToProps, mapDispatch)(PerformerPayoutRequestPage);
