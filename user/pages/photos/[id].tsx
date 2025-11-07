import 'react-responsive-carousel/lib/styles/carousel.min.css';

import { FlagOutlined } from '@ant-design/icons';
import { CommentForm, ListComments } from '@components/comment';
import SeoMetaHead from '@components/common/seo-meta-head';
import ReportContentPopup from '@components/photos/report-content-pop-up';
import {
  createComment, deleteComment,
  getComments, moreComment
} from '@redux/comment/actions';
import {
  Button,
  List,
  message,
  Tooltip
} from 'antd';
import dynamic from 'next/dynamic';
import nextCookie from 'next-cookies';
import useTranslation from 'next-translate/useTranslation';
import { useEffect, useState } from 'react';
import { connect } from 'react-redux';
import { Carousel } from 'react-responsive-carousel';
import { IPerformerGallery, IPhoto, IUser } from 'src/interfaces';
import { capitalizeFirstLetter, getResponseError, redirect } from 'src/lib';
import { galleryService, photoService, reportContentService } from 'src/services';

import style from './index.module.less';

const ListItem = dynamic(() => import('@components/common/base/list-item'));
const Loader = dynamic(() => import('@components/common/base/loader'));
const NumberFormat = dynamic(() => import('@components/common/layout/numberformat'));
const PageHeader = dynamic(() => import('@components/common/layout/page-header'));

interface IProps {
  data: IPerformerGallery;
  loggedIn: boolean;
  currentUser: IUser;
  commentMapping: any;
  getComments: Function;
  moreComment: Function;
  createComment: Function;
  deleteComment: Function;
}

function PhotosPages({
  data,
  loggedIn,
  currentUser,
  commentMapping,
  getComments: dispatchGetComments,
  moreComment: handleLoadMore,
  createComment: handleCreateComment,
  deleteComment: handleDelete
}: IProps) {
  const [photos, setPhotos] = useState<IPhoto[]>([]);
  const [totalPhoto, setTotalPhoto] = useState(0);
  const [searching, setSearching] = useState(false);
  const [limit] = useState(12);
  const [offset, setOffset] = useState(0);
  const [selectedItem, setSelectedItem] = useState(0);
  const [success] = useState(true);
  const { t } = useTranslation();
  const [loading, setLoading] = useState(false);
  const [showReportContentPopup, setShowReportContentPopup] = useState(false);
  const [reportCategories, setReportCategories] = useState([]);
  const [commentFilterQuery, setCommentFilterQuery] = useState({
    limit: 12,
    offset: 0
  });

  const {
    name, description, token, isSale, numOfItems
  } = data;

  const dataSource = [
    {
      title: t('common:name'),
      description: name
    },
    { title: t('common:description'), description },
    { title: t('common:photos'), description: numOfItems },
    { title: t('common:price'), description: !isSale ? t('common:free') : <NumberFormat value={token} suffix={t('common:tokens')} /> }
  ];

  const comments = data?._id && commentMapping[data._id] ? commentMapping[data?._id].items : [];
  const fetchingComment = data?._id && commentMapping[data._id] ? commentMapping[data._id].requesting : false;
  const totalComments = data?._id && commentMapping[data._id] ? commentMapping[data?._id].total : data?.stats.comments;

  const responseError = async (e) => {
    const err = await Promise.resolve(e);
    message.error(getResponseError(err));
  };

  const getPhotosByGallery = async () => {
    try {
      setSearching(true);
      const resp = await photoService.searchByGallery(data._id, {
        limit,
        offset
      });

      setPhotos(resp.data.data);
      setTotalPhoto(resp.data.total);
    } catch (error) {
      responseError(error);
    } finally {
      setSearching(false);
    }
  };

  const loadMore = async (index: number) => {
    const position = index + 1;
    if (position !== photos.length) return;

    const hasMore = photos.length < totalPhoto;
    if (hasMore) {
      try {
        const result = limit + offset;
        const resp = await photoService.searchByGallery(data._id, {
          limit,
          offset: result
        });
        setPhotos([...photos, ...resp.data.data]);
        setOffset(result);
      } catch (error) {
        responseError(error);
      } finally {
        setSearching(false);
      }
    }
  };

  const handleReportContent = async (val) => {
    try {
      setSearching(true);
      await reportContentService.create({
        target: 'video',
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
      setSearching(false);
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
        limit: commentFilterQuery.limit,
        offset: commentFilterQuery.offset
      });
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
      objectId: data._id
    });
  };

  const handleDeleteComment = (item) => {
    if (!window.confirm('Are you sure to remove this comment?')) return;
    handleDelete(item._id);
  };

  useEffect(() => {
    getPhotosByGallery();

    if (!currentUser.isPerformer) {
      getReportCategory();
      getComment();
    }
  }, []);

  return (
    <div className="photo-page">
      <SeoMetaHead item={data} canonical={`/photos/${data?._id}`} />
      <PageHeader
        // title={`${t('common:photoWithName', { name: capitalizeFirstLetter(name) })}`}
        title={capitalizeFirstLetter(name)}
      />
      {success && !loading && (
      <div className={style['photo-carousel-content']}>
        {searching && (<Loader spinning fullScreen={false} />)}
        <Carousel
          dynamicHeight
          onClickItem={(index) => setSelectedItem(index + 1)}
          selectedItem={selectedItem}
          onChange={loadMore.bind(this)}
          showIndicators
          swipeable
        >
          {photos.map((p) => (
            <div key={p._id}>
              <img
                alt=""
                src={p.photo.url}
                style={{ objectFit: 'contain' }}
              />
              <p className="legend">{p.title}</p>
            </div>
          ))}
        </Carousel>
        <div className="acction-box">
          {loggedIn && reportCategories
              && (
                <>
                  <Tooltip title="Report">
                    <Button
                      style={{ widows: 'auto' }}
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
                    submitting={searching}
                    hideReportContentPopup={() => setShowReportContentPopup(false)}
                    handleReportContent={(val) => handleReportContent(val)}
                  />
                </>
              )}
        </div>
        <List
          dataSource={dataSource}
          renderItem={(item) => (
            <ListItem description={item.description} title={item.title} />
          )}
        />
        <CommentForm
          creator={currentUser}
          onSubmit={handleCreateComment}
          objectId={data?._id}
          objectType="gallery"
          requesting={false}
        />
        <p>{`Comments (${data?.stats?.comments || 0})`}</p>
        <ListComments
          key={`list_comments_${data?._id}_${comments.length}`}
          requesting={fetchingComment}
          comments={comments}
          total={totalComments}
          onDelete={handleDeleteComment}
          user={currentUser}
          canReply
        />
        {comments.length < totalComments
          && <p className="text-center"><a aria-hidden onClick={loadMoreComment}>More comments...</a></p>}
      </div>
      )}

    </div>
  );
}

PhotosPages.authenticate = false;
PhotosPages.layout = 'public';
PhotosPages.getInitialProps = async (ctx) => {
  try {
    const { query } = ctx;
    if (query.data) return { data: JSON.parse(query.data) };
    const { token } = nextCookie(ctx);
    const headers = { Authorization: token };
    const resp = await galleryService.publicDetails(query.id, headers);
    return {
      data: resp.data
    };
  } catch (e) {
    return redirect('/404', ctx);
  }
};

const mapStates = (state) => ({
  loggedIn: state.auth.loggedIn,
  currentUser: state.user.current,
  commentMapping: { ...state.comment.commentMapping }
});

const mapDispatchs = {
  getComments,
  moreComment,
  createComment,
  deleteComment
};

export default connect(mapStates, mapDispatchs)(PhotosPages);
