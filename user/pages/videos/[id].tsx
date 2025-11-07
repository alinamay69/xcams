import {
  ClockCircleOutlined,
  DownloadOutlined,
  FlagOutlined
  // HourglassOutlined
} from '@ant-design/icons';
import { CommentForm, ListComments } from '@components/comment';
import ModalBuyAssets from '@components/performer-assets/common/modal-buy-assets';
import ReportContentPopup from '@components/photos/report-content-pop-up';
import { FormatTranslation } from '@components/translation/FormatTranslation';
import {
  createComment, deleteComment,
  getComments, moreComment
} from '@redux/comment/actions';
import { updatePerformerAsset } from '@redux/performer/actions';
import { updateCurrentUserBalance } from '@redux/user/actions';
import { APIRequest } from '@services/api-request';
import {
  Alert, Button, message, Tooltip
} from 'antd';
import getConfig from 'next/config';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/router';
import nextCookie from 'next-cookies';
import useTranslation from 'next-translate/useTranslation';
import { useEffect, useRef, useState } from 'react';
import { connect, ConnectedProps, useDispatch } from 'react-redux';
import Popup from 'src/components/common/base/popup';
import { IVideo } from 'src/interfaces';
import {
  capitalizeFirstLetter,
  formatDate,
  formatDuration,
  getResponseError,
  redirect
} from 'src/lib';
import {
  productService, purchaseItemService, reportContentService, videoService
} from 'src/services';

import style from './index.module.less';

const SeoMetaHead = dynamic(() => import('@components/common/seo-meta-head'));
const NumberFormat = dynamic(() => import('@components/common/layout/numberformat'));
const ProfileCard = dynamic(() => import('@components/performer/profile-card'));
// const Popup = dynamic(() => import('src/components/common/base/popup'), { ssr: false });

const mapStates = (state) => ({
  placeholderAvatarUrl: state.ui.placeholderAvatarUrl,
  loggedIn: state.auth.loggedIn,
  currentUser: state.user.current,
  currentPerformer: state.performer.current,
  commentMapping: { ...state.comment.commentMapping }
});

const mapDispatch = {
  dispatchUpdateCurrentUserBalance: updateCurrentUserBalance,
  getComments,
  moreComment,
  createComment,
  deleteComment
};

const connector = connect(mapStates, mapDispatch);

type PropsFromRedux = ConnectedProps<typeof connector>;

type IProps = {
  data: IVideo;
  getComments: Function;
  createComment: Function;
  deleteComment: Function;
  commentMapping: any;
};

function VideoDetailPage({
  data,
  loggedIn,
  currentUser,
  placeholderAvatarUrl,
  dispatchUpdateCurrentUserBalance,
  commentMapping,
  getComments: dispatchGetComments,
  createComment: handleCreateComment,
  moreComment: handleLoadMore,
  deleteComment: handleDelete
}: IProps & PropsFromRedux) {
  const router = useRouter();
  const popupRef = useRef<any>(null);
  const buyAssetsRef = useRef(null);
  const [video, setVideo] = useState(data);
  const { t } = useTranslation();
  const [loading, setLoading] = useState(false);
  const [showReportContentPopup, setShowReportContentPopup] = useState(false);
  const [reportCategories, setReportCategories] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [commentFilterQuery, setCommentFilterQuery] = useState({
    limit: 12,
    offset: 0
  });
  const [product, setProduct] = useState(null);
  const dispatch = useDispatch();

  const dataSource: { title: string; description: any }[] = [
    { title: `${t('common:postedBy')}:`, description: video.performer?.username },
    { title: `${t('common:addedOn')}:`, description: formatDate(video.createdAt) },
    { title: `${t('common:duration')}:`, description: formatDuration(video.video?.duration) }
  ];

  const comments = video?._id && commentMapping[video._id] ? commentMapping[video?._id].items : [];
  const fetchingComment = video?._id && commentMapping[video._id] ? commentMapping[video._id].requesting : false;
  const totalComments = video?._id && commentMapping[video._id] ? commentMapping[video?._id].total : video?.stats.comments;

  if (video.isSaleVideo) {
    dataSource.push({
      title: `${t('common:price')}:`,
      description: <NumberFormat value={video.token} suffix={` ${t('common:tokens')}`} />
    });
  }

  const getVideoDetail = async () => {
    try {
      const resp = await videoService.userFindVideoById(video._id);
      setVideo(resp.data);
    } catch (e) {
      const err = await Promise.resolve(e);
      message.error(getResponseError(err));
    }
  };

  const getBaseApiEndpoint = () => {
    const { API_ENDPOINT } = APIRequest;
    if (API_ENDPOINT) return API_ENDPOINT;

    const { publicRuntimeConfig } = getConfig();
    return publicRuntimeConfig.API_ENDPOINT;
  };

  const onOk = async () => {
    try {
      if (!currentUser || !currentUser._id) {
        message.error(`${t('common:errPleaseLogin')}!`);
        router.push('/auth/login/user');
        return;
      }

      await purchaseItemService.purchaseVideo(video._id);
      popupRef.current.setVisible(false);
      await getVideoDetail();

      const value = -1 * data.token;
      dispatchUpdateCurrentUserBalance(value);
      message.success(t('common:successPurchasedVideo', { token: data.token }));
    } catch (error) {
      // responseError(error);
    }
  };

  const purchase = () => {
    if (!loggedIn) {
      message.error(`${t('common:errPleaseLogin')}!`);
      return;
    }

    popupRef.current.setVisible(true);
  };

  const download = () => {
    const baseApiEndpoint = getBaseApiEndpoint();

    if (video.isBought || !video.isSaleVideo) {
      fetch(`${baseApiEndpoint}/users/download/video/${encodeURIComponent(video._id)}`, {
        method: 'GET'
      })
        .then((response) => response.blob())
        .then((blob) => {
          const url = window.URL.createObjectURL(
            new Blob([blob], { type: blob.type })
          );
          const e = document.createElement('a');
          const extension = blob.type.split('/')[1];
          e.href = url;
          e.download = `${video.title}.${extension}`;
          e.rel = 'noopener noreferrer';
          document.body.appendChild(e);
          e.click();
        });
    }
  };

  const getReportCategory = async () => {
    try {
      setLoading(true);
      const resp = await reportContentService.getReportCategoryList();
      setReportCategories(resp.data.data);
    } catch (e) {
      const error = await e;
      message.error(error.message || 'Error occured, please try again later');
    } finally {
      setLoading(false);
    }
  };

  const getComment = () => {
    if (data) {
      dispatchGetComments({
        objectId: data._id,
        commentFilterQuery
      });
    }
  };

  useEffect(() => {
    if (!currentUser.isPerformer) {
      getReportCategory();
      getComment();
    }
  }, []);

  const handleReportContent = async (val) => {
    try {
      setSubmitting(true);
      await reportContentService.create({
        target: 'gallery',
        targetId: data._id,
        source: 'user',
        sourceId: currentUser._id || '',
        performerId: data.performerId || '',
        title: val.title || '',
        description: val.description || '',
        status: 'reported'
      });

      setShowReportContentPopup(false);
      message.success('Thank you for submitting the report. We will review your report soon!');
    } catch (e) {
      const error = await e;
      message.error(error.message || 'Error occured, please try again later');
    } finally {
      setSubmitting(false);
    }
  };

  const loadMoreComment = () => {
    setCommentFilterQuery(
      {
        ...commentFilterQuery,
        offset: commentFilterQuery.limit + commentFilterQuery.offset
      }
    );
    handleLoadMore({
      limit: commentFilterQuery.limit,
      offset: commentFilterQuery.limit + commentFilterQuery.offset,
      objectId: video._id
    });
  };

  const handleDeleteComment = (item) => {
    if (!window.confirm('Are you sure to remove this comment?')) return;
    handleDelete(item._id);
  };

  const showAssetToBuy = async (item, type: 'product') => {
    const {
      name,
      type: itemType,
      isBought
    } = item;

    switch (type) {
      case 'product':
        if (isBought && itemType === 'digital') {
          message.info(
            `You have purchased ${name} already. Please check your email!`
          );
          return;
        }
        break;
      default:
        break;
    }
    buyAssetsRef.current.showModalBuyAssets(item, type, true);
  };

  const getProduct = async () => {
    try {
      const resp = await productService.userGetDetails(video.productId);
      setProduct(resp.data);
    } catch (error) {
      getResponseError(error);
    }
  };

  const onBoughtAssetSuccess = (type, id, payload) => {
    dispatch(updatePerformerAsset({ type, id, payload }));
  };

  useEffect(() => {
    getProduct();
  }, []);

  return (
    <div className={style['video-detail-page']}>
      <ModalBuyAssets
        ref={buyAssetsRef}
        onSucess={onBoughtAssetSuccess}
        loggedIn={loggedIn}
        updateCurrentUserBalance={dispatchUpdateCurrentUserBalance}
      />
      <SeoMetaHead item={video} canonical={`/videos/${video._id}`} />
      <div className={style['video-header']}>
        <div className={style['vid-title']}>{video.title}</div>
        {/* <div className={style['vid-duration']}>
              <HourglassOutlined />
              &nbsp;
              {formatDuration(video.video.duration || 0)}
            </div> */}
        <div className={style['vid-duration']}>
          <ClockCircleOutlined />
              &nbsp;
          {formatDate(video.createdAt)}
        </div>
      </div>
      <div className={style['video-player']}>
        {(!video.isSaleVideo || video.isBought) && (
          <video
            src={video.video.url}
            controls
            poster={video?.thumbnail ? video?.thumbnail : '/no-image.png'}
          />
        )}
        {video.isSaleVideo && !video.isBought && video.trailer && (
          <>
            <video
              src={video?.trailer.url}
              controls
              poster={video?.thumbnail ? video?.thumbnail : '/no-image.png'}
            />
            <p style={{ margin: '10px', textAlign: 'center' }}>
              <FormatTranslation id="common:youAreWatchingTeaserVideo" />
            </p>
          </>
        )}
        {video.isSaleVideo && !video.isBought && !video.trailer && (
          <img className={style['video-thumbnail']} src={video?.thumbnail ? video?.thumbnail : '/no-image.png'} alt="" />
        )}
      </div>

      <div className={style['video-stats']}>
        {video?.isSaleVideo && !video.isBought && (
          <Button
            type="primary"
            htmlType="button"
            onClick={purchase}
          >
            <NumberFormat
              value={video.token}
              prefix={`Buy ${capitalizeFirstLetter(video.title || '')} For `}
              suffix=" Tokens"
            />
          </Button>
        )}
        {((loggedIn && video?.isBought) || (loggedIn && !video?.isSaleVideo)) && (
          <Button
            type="dashed"
            htmlType="button"
            onClick={download}
          >
            <DownloadOutlined />
            {' '}
            <FormatTranslation id="common:download" />
          </Button>
        )}
        {loggedIn && reportCategories
          && (
            <>
              <Tooltip title="Report">
                <Button
                  style={{ width: 'auto' }}
                  type="primary"
                  onClick={() => setShowReportContentPopup(true)}
                >
                  <FlagOutlined />
                  {' '}
                  Report
                </Button>
              </Tooltip>
              <ReportContentPopup
                mediaContent={data}
                reportCategories={reportCategories}
                showReportContentPopup={showReportContentPopup}
                loading={loading}
                submitting={submitting}
                hideReportContentPopup={() => setShowReportContentPopup(false)}
                handleReportContent={(val) => handleReportContent(val)}
              />
            </>
          )}
      </div>
      {video?.isSaleVideo && !video?.isBought && (
        <div style={{ margin: '10px 0' }}>
          <Alert
            message={`${t('common:toViewFullContentPleaseBuyThisVideo')}!`}
            type="error"
          />
        </div>
      )}
      <div className={style['video-info']}>
        <div className={style['video-description']}>
          {video?.description || <FormatTranslation id="common:errNoVideoDescription" />}
        </div>
      </div>
      <CommentForm
        creator={currentUser}
        onSubmit={handleCreateComment}
        objectId={video?._id}
        objectType="video"
        requesting={false}
      />
      <p>{`Comments (${video?.stats?.comments || 0})`}</p>
      <ListComments
        key={`list_comments_${video?._id}_${comments.length}`}
        requesting={fetchingComment}
        comments={comments}
        total={totalComments}
        onDelete={handleDeleteComment}
        user={currentUser}
        canReply
      />
      {comments.length < totalComments
        && <p className="text-center"><a aria-hidden onClick={loadMoreComment}>More comments...</a></p>}
      {video.isAddProductLink && video.productId && (
        <div className={style['video-product-link']}>
          <Button type="dashed" onClick={() => showAssetToBuy(product, 'product')}>Buy product</Button>
        </div>
      )}
      {video.performer && (
        <ProfileCard
          placeholderAvatarUrl={placeholderAvatarUrl}
          performer={video.performer}
          searching={false}
        />
      )}
      <Popup
        ref={popupRef}
        title={`Buy Video ${video.title}`}
        content={(
          <div>
            <strong><FormatTranslation id="common:availableHighQualityVideo" /></strong>
            <h3>
              <NumberFormat
                value={video.token}
                prefix={`Buy ${capitalizeFirstLetter(video.title || '')} For `}
                suffix=" Tokens"
              />
            </h3>
          </div>
          )}
        onOk={onOk}
      />
    </div>
  );
}

VideoDetailPage.getInitialProps = async (ctx) => {
  try {
    const { query } = ctx;
    const { token } = nextCookie(ctx);
    const headers = { Authorization: token || '' };
    const resp = await videoService.userFindVideoById(query.id, headers);
    return {
      data: resp.data
    };
  } catch {
    return redirect('/404', ctx);
  }
};

export default connector(VideoDetailPage);
