import CustomVideoRequestList from '@components/performer/custom-video-request-list';
import { getResponseError, getSearchData } from '@lib/utils';
import { customVideoService } from '@services/custom-video.service';
import { Button, message, Space } from 'antd';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';

import style from './index.module.less';

const PageTitle = dynamic(() => import('@components/common/page-title'));
const PageHeader = dynamic(() => import('@components/common/layout/page-header'));

function PerformerCustomVideoPage() {
  const router = useRouter();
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
      const resp = await customVideoService.search({
        ...filter,
        limit,
        offset,
        sortBy,
        sort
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

  const onRemove = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this item?')) {
      return false;
    }

    try {
      await customVideoService.delete(id);
      message.success('Request deleted!');
      getData();
    } catch (e) {
      const err = await Promise.resolve(e);
      message.error(getResponseError(err));
    }
    return {};
  };

  return (
    <div className={style['custom-video-page']}>
      <PageTitle title="My custom video requests" />
      <PageHeader
        title="Custom Video Request"
        extra={(
          <Space>
            <Button
              type="primary"
              onClick={() => router.push('/account/performer/custom-video/create')}
            >
              Add a new custom video request
            </Button>
          </Space>
          )}
      />
      <CustomVideoRequestList
        customVideoRequests={data}
        searching={searching}
        total={total}
        onChange={onChange.bind(this)}
        pageSize={query.limit}
        remove={onRemove.bind(this)}
      />
    </div>
  );
}

PerformerCustomVideoPage.authenticate = true;
PerformerCustomVideoPage.layout = 'primary';

export default (PerformerCustomVideoPage);
