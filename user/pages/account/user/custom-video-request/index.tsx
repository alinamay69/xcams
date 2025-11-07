import RequestingCustomVideoList from '@components/user/requesting-custom-video-list';
import { getResponseError, getSearchData } from '@lib/utils';
import { customVideoService } from '@services/custom-video.service';
import {
  message
} from 'antd';
import dynamic from 'next/dynamic';
import React, { useEffect, useState } from 'react';

import style from './index.module.less';

const PageTitle = dynamic(() => import('@components/common/page-title'));
const PageHeader = dynamic(() => import('@components/common/layout/page-header'));

function RequestingCusomVideoPage() {
  const [query, setQuery] = useState({
    limit: 10,
    offset: 0,
    sortBy: 'createdAt',
    sort: 'desc',
    filter: {}
  });
  const [data, setData] = useState([]);
  const [total, setTotal] = useState(0);
  const [searching, setSearch] = useState(false);

  const getData = async () => {
    const {
      filter, limit, sort, sortBy, offset
    } = query;
    try {
      const resp = await customVideoService.getRequesting({
        ...filter,
        limit,
        offset,
        sortBy,
        sort,
        status: 'pending'
      });
      await setData(resp.data.data);
      setTotal(resp.data.total);
    } catch (e) {
      const err = Promise.resolve(e);
      message.error(getResponseError(err));
    } finally {
      setSearch(false);
    }
  };

  useEffect(() => {
    getData();
  }, []);

  const onChange = async (pagination, filters, sorter) => {
    const oldState = query;
    await setQuery(getSearchData(pagination, filters, sorter, oldState));
    getData();
  };

  return (
    <div className={style['custom-video-page']}>
      <PageTitle title="User custom video requests" />
      <PageHeader
        title="Request custom video from user"
      />
      <RequestingCustomVideoList
        customVideoRequests={data}
        searching={searching}
        total={total}
        onChange={onChange.bind(this)}
        pageSize={query.limit}
      />
    </div>
  );
}

RequestingCusomVideoPage.authenticate = true;
RequestingCusomVideoPage.layout = 'primary';

export default (RequestingCusomVideoPage);
