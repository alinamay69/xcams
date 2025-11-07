import {
  HeartFilled,
  HeartOutlined,
  LockOutlined
} from '@ant-design/icons';
import {
  FemaleSignIcon,
  MaleSignIcon,
  TransgenderIcon
} from '@components/common/base/icons';
import AntMediaPlayer from '@components/streaming/ant-media-player';
import { getResponseError } from '@lib/utils';
import { updatePerformerFavourite } from '@redux/performer/actions';
import { currentUserSelector } from '@redux/selectors';
import { favouriteService } from '@services/favourite.service';
import { streamService } from '@services/stream.service';
import {
  Button,
  Card, message
} from 'antd';
import classNames from 'classnames';
import Link from 'next/link';
import React, { useRef, useState } from 'react';
import { connect, ConnectedProps, useSelector } from 'react-redux';
import { GENDER, IPerformer } from 'src/interfaces';

import style from './grid-card.module.less';

const renderTitle = (gender: GENDER, name: string) => (
  <div className="p-title">
    <span style={{ marginRight: 5 }}>{name}</span>
    {gender === 'male' ? (
      <span className="anticon">
        <MaleSignIcon />
      </span>
    ) : gender === 'female' ? (
      <span className="anticon">
        <FemaleSignIcon />
      </span>
    ) : (
      <span className="anticon">
        <TransgenderIcon />
      </span>
    )}
  </div>
);

type IGridCard = {
  performer: IPerformer;
  className?: string;
  placeholderAvatarUrl: string;
};

const mapStates = (state: any) => ({
  loggedIn: state.auth.loggedIn,
  placeholderAvatarUrl: state.ui.placeholderAvatarUrl,
  currentUser: currentUserSelector(state)
});

const mapDispatches = {
  dispatchUpdatePerformerFavorite: updatePerformerFavourite
};

const connector = connect(mapStates, mapDispatches);

type PropsFromRedux = ConnectedProps<typeof connector>;

function GridCard({
  performer,
  loggedIn,
  className = 'performer-box',
  placeholderAvatarUrl = '/default-user-icon.png',
  dispatchUpdatePerformerFavorite,
  currentUser
}: IGridCard & PropsFromRedux) {
  const [hovered, setHover] = useState(false);
  const videoRef = useRef(null);
  const timeout = useRef<any>();
  const enableInteractiveThumbnails = useSelector(
    (state: any) => state.settings.enableInteractiveThumbnails
  );
  // const [storyList, setStoryList] = useState([]);

  const onLike = async () => {
    const { _id, isFavorite } = performer;
    try {
      await favouriteService.favorite(_id, isFavorite);
      dispatchUpdatePerformerFavorite(_id);
    } catch (error) {
      const e = await Promise.resolve(error);
      message.error(getResponseError(e));
    }
  };

  const { isOnline, streamingStatus } = performer;
  const statusClassNames = ['p-status'];
  let status = 'offline';
  if (isOnline) {
    switch (streamingStatus) {
      case 'private':
        statusClassNames.push('private');
        status = 'private chat';
        break;
      case 'group':
        statusClassNames.push('group');
        status = 'group chat';
        break;
      case 'public':
        status = 'live';
        statusClassNames.push('online');
        break;
      default:
        status = 'online';
        statusClassNames.push('online');
        break;
    }
  } else {
    statusClassNames.push('offline');
  }

  const getStream = async () => {
    const resp = await streamService.getPublicStream(performer._id);
    return resp.data._id;
  };

  const onHover = async () => {
    timeout.current = setTimeout(async () => {
      try {
        setHover(true);
        const streamId = await getStream();
        streamId
          && videoRef
          && videoRef.current
          && videoRef.current.playHLS(streamId);
      } catch {
        // log
      }
    }, 1000);
  };

  const onLeave = () => {
    clearTimeout(timeout.current);
    timeout.current = null;
    setHover(false);
    videoRef.current && videoRef.current.resetPlaybackVideo();
  };

  return (
    <Card.Grid
      className={className}
      key={performer._id}
      hoverable={false}
      onMouseEnter={() => enableInteractiveThumbnails && onHover()}
      onMouseLeave={() => onLeave()}
    >
      {performer.isBlocked && (
        <div className="blocked-thumb">
          <LockOutlined />
        </div>
      )}
      <div className={style['flip-card']}>
        <div className="flip-card-inner">
          <div className={style['flip-card-front']}>
            <a>
              <div className="model-card">
                <img
                  src={performer?.avatar || placeholderAvatarUrl}
                  alt="avatar-hover"
                  className="avatar-front"
                />
                <div className="card-top-status">
                  {performer.streamingStatus === 'public' && (
                    <div className="live-status">
                      <span>live</span>
                    </div>
                  )}
                  {performer.streamingStatus === 'private' && (
                    <div className="private-status">
                      <span>Private</span>
                    </div>
                  )}
                  <div
                    aria-hidden
                    className={classNames('like-button', { hidden: !loggedIn })}
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      onLike();
                    }}
                  >
                    {performer.isFavorite ? (
                      <HeartFilled className="icon" />
                    ) : (
                      <HeartOutlined className="icon" />
                    )}
                  </div>
                </div>
                <AntMediaPlayer
                  ref={videoRef}
                  configs={{}}
                  classNames={classNames(
                    'performer-stream-interactive',
                    hovered ? 'show' : ''
                  )}
                />
                <div className="card-bottom">
                  <div className="status-model">
                    <span className={statusClassNames.join(' ')} />
                  </div>
                  <div className="model-name">
                    <div className="name">
                      {renderTitle(performer.gender, performer.username)}
                      <span className="verified-icon" />
                    </div>
                    <span className="tagname">
                      @
                      {performer?.username || 'N/A'}
                    </span>
                  </div>
                </div>
              </div>
            </a>
          </div>
          <div className="flip-card-back">
            <a>
              <div
                className="model-avatar"
                style={{
                  backgroundImage: `url(${
                    performer?.avatar || placeholderAvatarUrl
                  })`
                }}
              />
              <div
                className={classNames('performer-info-avatar-wrapper', {
                  // new: storyList.includes('new')
                })}
              >
                <a
                  className={classNames('performer-info-avatar', {
                    // new: storyList.includes('new'),
                    // viewed: storyList.includes('active'),
                    // none: storyList.includes('inactive'),
                  })}
                  aria-hidden
                >
                  <img
                    alt="Avatar"
                    src={performer.avatar || placeholderAvatarUrl}
                  />
                </a>
              </div>
              <div className="card-bottom">
                <div className="status-model">
                  <span className={statusClassNames.join(' ')} />
                </div>
                <div className="model-name">
                  <div className="name">
                    <span className="name-t">
                      {performer?.name || performer?.username || 'N/A'}
                    </span>
                    <span className="verified-icon">
                      {/* {performer?.verifiedAccount && (
                        <img
                          src="/icon-verification.png"
                          alt=""
                          height={20}
                          width={20}
                        />
                      )} */}
                    </span>
                  </div>
                  <span className="tagname">
                    @
                    {performer?.username || 'N/A'}
                  </span>
                </div>
              </div>
              <Link
                href={{
                  pathname: '/profile/[username]',
                  query: { performer: JSON.stringify(performer) }
                }}
                as={`/profile/${performer.username}`}
              >
                <a
                  aria-hidden
                  onClick={(e) => currentUser?.isPerformer && e.preventDefault()}
                  className="model-link"
                >
                  View Profile
                </a>
              </Link>
              <Button className={style['btn-like-model']} onClick={onLike}>
                {performer?.stats?.favorites}
                {' '}
                Like
              </Button>
              <Link
                href={{
                  pathname: '/stream/privatechat/[username]',
                  query: { performer: JSON.stringify(performer) }
                }}
                as={`/stream/privatechat/${performer.username}`}
              >
                <a
                  aria-hidden
                  onClick={(e) => currentUser?.isPerformer && e.preventDefault()}
                  className="model-link"
                >
                  Private Chat
                </a>
              </Link>
            </a>
          </div>
        </div>
      </div>
    </Card.Grid>
  );
}

export default connector(GridCard);
