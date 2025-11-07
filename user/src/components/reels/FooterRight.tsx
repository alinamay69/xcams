import {
  CommentOutlined,
  LikeFilled,
  LikeOutlined, ShareAltOutlined,
  UserOutlined
} from '@ant-design/icons';
import { CommentForm, ListComments } from '@components/comment';
import { checkUserLogin } from '@lib/utils';
import {
  createComment, deleteComment,
  getComments, moreComment
} from '@redux/comment/actions';
import { currentUserSelector } from '@redux/selectors';
import {
  Avatar, message, Modal
} from 'antd';
import Link from 'next/link';
import Router from 'next/router';
import { useState } from 'react';
import { connect, ConnectedProps, useSelector } from 'react-redux';
import { IPerformer, IUser } from 'src/interfaces';

import style from './FooterRight.module.less';

const mapStates = (state) => ({
  loggedIn: state.auth.loggedIn,
  commentMapping: { ...state.comment.commentMapping }
});

const mapDispatch = {
  getComments,
  moreComment,
  createComment,
  deleteComment
};

const connector = connect(mapStates, mapDispatch);

type PropsFromRedux = ConnectedProps<typeof connector>;

interface IProps {
  item: any;
  performer: IPerformer;
  onMuteToggle: Function;
  isMuted: boolean;
  getComments: Function;
  createComment: Function;
  deleteComment: Function;
  commentMapping: any;
  handleReaction: Function;
}

function FooterRight({
  item,
  performer, onMuteToggle, isMuted,
  loggedIn,
  commentMapping,
  getComments: dispatchGetComments,
  createComment: handleCreateComment,
  moreComment: handleLoadMore,
  deleteComment: handleDelete,
  handleReaction
}: IProps & PropsFromRedux) {
  const currentUser = useSelector((state) => currentUserSelector(state)) as IUser;
  const [openComment, setOpenComment] = useState(false);
  const [commentFilterQuery, setCommentFilterQuery] = useState({
    limit: 12,
    offset: 0
  });

  const comments = item?.video?.fileId && commentMapping[item?.video.fileId] ? commentMapping[item?.video?.fileId].items : [];
  const fetchingComment = item?.video?.fileId && commentMapping[item?.video.fileId] ? commentMapping[item?.video.fileId].requesting : false;
  const totalComments = item?.video?.fileId && commentMapping[item?.video.fileId] ? commentMapping[item?.video?.fileId].total : item?.video?.stats?.comments;

  const getComment = () => {
    dispatchGetComments({
      objectId: item.video.fileId,
      ...commentFilterQuery
    });
  };

  const handleOpenComment = () => {
    if (!loggedIn) {
      message.error('Please Log In');
      Router.push('/auth/login/user');
      return;
    }

    if (item) {
      getComment();
    }

    setOpenComment(true);
  };

  const sendMessage = () => {
    if (!checkUserLogin(loggedIn, currentUser)) {
      Router.push('/auth/login/user');
      return;
    }

    Router.push({
      pathname: '/messages',
      query: {
        toSource: 'performer',
        toId: performer._id || ''
      }
    });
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
      objectId: item.video.fileId
    });
  };

  const handleDeleteComment = (video: any) => {
    if (!window.confirm('Are you sure to remove this comment?')) return;
    handleDelete(video._id);
  };

  const handleCoppy = (url: string) => {
    navigator.clipboard.writeText(url).then(() => {
      message.success('Link has been copied!');
    }, () => {
      message.error('Copy error');
    });
  };

  const onReaction = () => {
    if (!item.video || !item.video.fileId) return;

    if (!currentUser || !currentUser._id) {
      message.error('Please login');
    }

    if (currentUser.isPerformer) {
      message.error('Only user roles can perform this action!');
      return;
    }

    handleReaction(item);
  };

  return (
    <div className={style['footer-right']}>
      <div className="sidebar-icon">
        <div className="avatar-status-reels">
          {performer._id && (
            <Link href={`/profile/${performer?.username}`}>
              <a>
                {performer?.avatar ? (
                  <Avatar src={performer?.avatar || '/no-avatar.png'} />
                ) : (
                  <UserOutlined />
                )}
              </a>
            </Link>
          )}
        </div>
      </div>

      <div className="sidebar-icon">
        <img onClick={() => sendMessage()} src="/messenger.png" alt="mute" width="30px" aria-hidden className="btn" />
      </div>

      <div className="sidebar-icon">
        <div className="volume-icon">
          <div
            aria-hidden
            className="volume-icn btn"
            onClick={() => onMuteToggle()}
          >
            {!isMuted ? (
              <img src="/volume.png" alt="volume" width="30px" />
            ) : (
              <img src="/mute.png" alt="mute" width="30px" />
            )}
          </div>
        </div>
      </div>

      <div className="sidebar-icon">
        <div className="btn" aria-hidden onClick={() => onReaction()}>
          {item.video?.isLiked ? <LikeFilled style={{ color: '#ff0066' }} /> : <LikeOutlined />}
        </div>
      </div>

      <div className="sidebar-icon">
        <div className="btn" aria-hidden onClick={() => handleOpenComment()}>
          <CommentOutlined />
        </div>
      </div>

      <div className="sidebar-icon">
        <div className="btn" aria-hidden onClick={() => handleCoppy(item.video?.url)}>
          <ShareAltOutlined />
        </div>
      </div>

      {openComment && (
        <Modal
          title={item?.title}
          centered
          closable
          visible={openComment}
          onCancel={() => setOpenComment(false)}
          width={500}
          className={style['comment-modal-tiktok-ui']}
          footer={false}
        >
          {/* <p>{`Comments (${item?.video?.stats?.comments || 0})`}</p> */}
          <ListComments
            key={`list_comments_${item?.video?.fileId}_${comments.length}`}
            requesting={fetchingComment}
            comments={comments}
            total={totalComments}
            onDelete={handleDeleteComment}
            user={currentUser}
            canReply
          />
          {comments.length < totalComments && <p className="text-center"><a aria-hidden onClick={loadMoreComment}>More comments...</a></p>}
          <CommentForm
            creator={currentUser}
            onSubmit={handleCreateComment}
            objectId={item?.video?.fileId}
            objectType="reels"
            requesting={false}
          />
        </Modal>
      )}
    </div>
  );
}

export default connector(FooterRight);
