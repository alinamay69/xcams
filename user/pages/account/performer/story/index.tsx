import { getSearchData } from '@lib/utils';
import { storyService } from '@services/story.service';
import { Button, message } from 'antd';
import dynamic from 'next/dynamic';
import Router from 'next/router';
import useTranslation from 'next-translate/useTranslation';
import { useEffect, useState } from 'react';

import style from './index.module.less';

const PageTitle = dynamic(() => import('@components/common/page-title'));
const PageHeader = dynamic(() => import('@components/common/layout/page-header'));
const StoriesTable = dynamic(() => import('@components/story/stories-table'), { ssr: false });

function PerformerStoriesPage() {
  const { t } = useTranslation();
  const [query, setQuery] = useState({
    limit: 12,
    offset: 0,
    sortBy: 'createdAt',
    sort: 'desc'
  });
  const [stories, setStories] = useState({
    data: [],
    total: 0
  });

  const getStories = async () => {
    try {
      const resp = await storyService.getStory(query);
      setStories({
        data: resp.data.data,
        total: resp.data.total
      });
    } catch (e) {
      const err = await e;
      message.error(err?.message || `${t('common:errOccured')}`);
    }
  };

  useEffect(() => {
    getStories();
  }, [query]);

  const onChange = (pagination, filters, sorter) => {
    setQuery(getSearchData(pagination, filters, sorter, query));
  };

  return (
    <div className={style['performer-stories-page']}>
      <PageTitle title={t('common:myStories')} />
      <div className={style['ant-page-header']}>
        <PageHeader
          title={t('common:myStories')}
          extra={(
            <Button
              type="primary"
              onClick={() => Router.push('/account/performer/story/create')}
            >
              {t('common:addNewStory')}
            </Button>
            )}
        />
      </div>
      <StoriesTable
        stories={stories.data}
        total={stories.total}
        onChange={onChange.bind(this)}
        pageSize={query.limit}
      />
    </div>
  );
}

PerformerStoriesPage.authenticate = true;
PerformerStoriesPage.layout = 'primary';

export default PerformerStoriesPage;
