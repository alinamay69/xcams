import PageTitle from '@components/common/page-title';
import { getResponseError } from '@lib/utils';
import { storyService } from '@services/index';
import {
  Button, message, Spin, Upload
} from 'antd';
import Router from 'next/router';
import useTranslation from 'next-translate/useTranslation';
import { useState } from 'react';

import style from './index.module.less';

function StoryUpload() {
  const { t } = useTranslation();

  const [fetching, setFetching] = useState(false);
  const [percent, setPercent] = useState(0);

  const uploadStory = async (data) => {
    if (!window.confirm('Are you sure want to upload ?')) return;
    try {
      setFetching(true);
      if (data.file.type.indexOf('image') === -1 && data.file.type.indexOf('video') === -1) {
        message.error(`${t('common:errorUploadStoryFile')}.`);
        return;
      }
      await storyService.createStory(data.file, {
        title: 'title',
        description: 'description',
        type: data.file.type.indexOf('image') > -1 ? 'image' : 'video'
      }, ({ percentage }) => {
        setPercent(percentage);
      }) as any;
      message.success(`${t('common:updateStorySuccess')}.`);
      setFetching(false);
      setPercent(0);
      setTimeout(() => {
        Router.push('/');
      }, 1500);
    } catch (e) {
      const error = await Promise.resolve(e);
      message.error(getResponseError(error));
      setFetching(false);
      setPercent(0);
    }
  };

  return (
    <div className={style.story}>
      <PageTitle title={t('common:newStory')} />
      <h1>{t('common:newStory')}</h1>
      <div className="stories-upload-wrapper">
        <div className="stories-change-upload-wrapper">
          <h2>{t('common:uploadNewStory')}</h2>
          {fetching ? (
            <div className="text-center" style={{ margin: 30 }}>
              {t('common:storyUpdating')}
              {' '}
              {percent.toFixed(2)}
              %
              {' '}
              <Spin />
            </div>
          ) : (
            <div className="upload">
              <div className="drop-zone">
                <Upload
                  beforeUpload={() => false}
                  accept={'image/*,video/*'}
                  className="drop-zone-btn"
                  showUploadList={false}
                  onChange={uploadStory}
                >
                  <p>{t('common:selectFilesToUpload')}</p>
                  <Button type="default" style={{ color: 'black' }}>{t('common:uploadFile')}</Button>
                </Upload>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

StoryUpload.authenticate = true;
StoryUpload.onlyPerformer = true;

export default StoryUpload;
