import { getSearchData } from '@lib/utils';
import { eventsListingService } from '@services/events-listing.service';
import { omit } from 'lodash';
import dynamic from 'next/dynamic';
import { useEffect, useState } from 'react';

import style from './index.module.less';

const PageTitle = dynamic(() => import('@components/common/page-title'));
const PageHeader = dynamic(() => import('@components/common/layout/page-header'));
const PurchasedEventsPassTable = dynamic(() => import('@components/user/purchased-events-pass-table'), { ssr: false });

export default function PurchasedEventsPass() {
  const [data, setData] = useState([]);
  const [total, setTotal] = useState(0);
  const [searching, setSearching] = useState(false);
  const [initialQuery, setInittialQuery] = useState({
    limit: 10,
    offset: 0,
    sortBy: 'createdAt',
    sort: 'desc'
  });

  const getData = async () => {
    const query = omit(initialQuery, ['data', 'total', 'loading']);
    await setSearching(true);
    try {
      const resp = await eventsListingService.userGetPurchased({ ...query });
      setTotal(resp.data.total);
      setData(resp.data.data);
    } catch (e) {
      return {};
    } finally { await setSearching(false); }
    return {};
  };

  useEffect(() => {
    getData();
  }, []);

  const onChange = async (pagination, filters, sorter) => {
    const oldState = initialQuery;
    await setInittialQuery(getSearchData(pagination, filters, sorter, oldState));
    getData();
  };

  const transactionsProps = {
    transactions: data,
    total,
    onChange: onChange.bind(this),
    pageSize: initialQuery.limit,
    searching
  };
  return (
    <div className={style['purchased-product']}>
      <PageTitle title="My Purchased Events Pass" />
      <PageHeader title="Purchased Events Pass" />
      <PurchasedEventsPassTable {...transactionsProps} />
    </div>
  );
}

PurchasedEventsPass.authenticate = true;
PurchasedEventsPass.layout = 'primary';
