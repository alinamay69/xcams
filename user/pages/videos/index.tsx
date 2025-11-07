import { FormatTranslation } from '@components/translation/FormatTranslation';
import { IResponse } from '@services/api-request';
import { Alert, Card, message } from 'antd';
import dynamic from 'next/dynamic';
import { NextRouter, withRouter } from 'next/router';
import useTranslation from 'next-translate/useTranslation';
import { useEffect, useState } from 'react';
import InfiniteScroll from 'react-infinite-scroller';
import { connect } from 'react-redux';
import { IDataResponse, IPerformer } from 'src/interfaces';
import { capitalizeFirstLetter, getResponseError, redirect } from 'src/lib';
import {
  addPerformerVideos,
  getPerformersVideos
} from 'src/redux/videos/actions';
import { performerService, videoService } from 'src/services';

import style from './index.module.less';

const PageTitle = dynamic(() => import('@components/common/page-title'));
const Loader = dynamic(() => import('@components/common/base/loader'), { ssr: false });
const VideoSingleCard = dynamic(() => import('@components/videos/video-single-card'), { ssr: false });

interface IProps {
  router: NextRouter;
  performer: IPerformer;
  total: number;
  data: any;
  error: any;
  ids: string[];
  success: boolean;
  searching: boolean;
  getPerformersVideos: Function;
  addPerformerVideos: Function;
}

function VideosPage({
  router: { query },
  performer,
  total,
  data,
  error,
  ids,
  success,
  searching,
  getPerformersVideos: dispatchGetPerformersVideos,
  addPerformerVideos: dispatchAddPerformerVideos
}: IProps) {
  const [limit] = useState(12);
  const [offset, setOffset] = useState(0);
  const username = performer && performer.username;
  const hasMore = ids.length < total;
  const { t } = useTranslation();

  const showError = async (e) => {
    const err = await Promise.resolve(e);
    message.error(getResponseError(err));
  };

  useEffect(() => {
    const performerId = performer ? performer._id : '';
    dispatchGetPerformersVideos({
      ...query,
      limit,
      offset,
      performerId
    });
  }, []);

  const loadMore = async () => {
    try {
      const performerId = performer ? performer._id : '';
      const result = limit + offset;
      const resp: IResponse<IDataResponse<any>> = await videoService.search({
        ...query,
        performerId,
        limit,
        offset: result
      });
      dispatchAddPerformerVideos(resp.data.data);
      setOffset(result);
    } catch (e) {
      showError(e);
    }
  };
  return (
    <>
      <PageTitle title={username ? t('common:videoWithUsername', { username: capitalizeFirstLetter(username) }) : t('common:videos')} />
      {searching && <Loader spinning fullScreen />}
      {error && <Alert type="error" message="Error request" banner />}
      {success && (
        <div className={style['videos-page']}>
          {query.username && !performer && (
            <Alert message="Performer not found." banner />
          )}
          <InfiniteScroll
            loadMore={loadMore.bind(this)}
            hasMore={hasMore}
            loader={(
              <p>
                <FormatTranslation id="common:loading" />
                ...
              </p>
            )}
          >
            <Card
              title={username ? t('common:videoWithUsername', { username: capitalizeFirstLetter(username) }) : t('common:videos')}
              bordered={false}
              hoverable={false}
            >
              {ids.length > 0
                && ids.map((id) => (
                  <Card.Grid hoverable={false}>
                    <VideoSingleCard
                      {...data[id]}
                      key={id}
                      video={data[id]}
                    />
                  </Card.Grid>
                ))}
            </Card>
          </InfiniteScroll>
        </div>
      )}
    </>
  );
}

VideosPage.getInitialProps = async (ctx) => {
  try {
    const { query } = ctx;
    if (query.performer) {
      return {
        performer: JSON.parse(query.performer)
      };
    }

    if (query.username) {
      const resp = await performerService.details(query.username);
      return {
        performer: resp.data
      };
    }

    return {};
  } catch {
    return redirect('/404', ctx);
  }
};

const mapStateToProps = (state) => ({ ...state.videos });
const mapDispatchs = { getPerformersVideos, addPerformerVideos };
export default withRouter(connect(mapStateToProps, mapDispatchs)(VideosPage));
