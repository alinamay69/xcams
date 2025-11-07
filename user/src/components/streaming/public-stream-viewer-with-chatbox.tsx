import ReportContentPopup from '@components/photos/report-content-pop-up';
import ChatBox from '@components/stream-chat/chat-box';
import Header from '@components/streaming/header';
import { formatMessage } from '@components/translation/FormatTranslation';
import { UserRankCard } from '@components/user/user-rank-card';
import { getPoster } from '@lib/stream';
import { checkUserLogin, getResponseError } from '@lib/utils';
import { currentUserSelector } from '@redux/selectors';
import {
  getStreamConversationSuccess,
  loadStreamMessages,
  receiveStreamMessageSuccess,
  resetAllStreamMessage,
  resetStreamConversation,
  resetStreamMessage
} from '@redux/stream-chat/actions';
import { messageService } from '@services/message.service';
import { performerService } from '@services/perfomer.service';
import { reportContentService } from '@services/report-content.service';
import { streamService } from '@services/stream.service';
import {
  Col, message, Row
} from 'antd';
import { useRouter } from 'next/router';
import {
  useContext, useEffect, useRef, useState
} from 'react';
import { connect, ConnectedProps } from 'react-redux';
import LiveSubscriber from 'src/components/streaming/subscriber';
import {
  HLS, IPerformer, IUser, WEBRTC
} from 'src/interfaces';
import { Event, SocketContext } from 'src/socket';

import Crowdfunding from './crowdfunding';
import Footer from './footer';
import { StreamGoals } from './stream-goals';
import style from './streaming-container.module.less';

// eslint-disable-next-line no-shadow
enum STREAM_EVENT {
  JOIN_BROADCASTER = 'join-broadcaster',
  MODEL_LEFT = 'model-left',
  ROOM_INFORMATIOM_CHANGED = 'public-room-changed',
  MODEL_UPDATE_STREAMING_STATUS = 'modelUpdateStreamingStatus',
  USER_LEFT_ROOM = 'USER_LEFT_ROOM'
}

// eslint-disable-next-line no-shadow
enum EVENT {
  BLOCK_USERS = 'nofify_users_block'
}

type IProps = {
  performer: IPerformer;
  user: IUser;
};

const mapStates = (state) => ({
  ui: state.ui,
  streamSettings: state.streaming.settings,
  user: currentUserSelector(state),
  loggedIn: state.auth.loggedIn,
  activeConversation: state.streamMessage.activeConversation
});

const mapDispatch = {
  dispatchLoadStreamMessages: loadStreamMessages,
  dispatchGetStreamConversationSuccess: getStreamConversationSuccess,
  receiveStreamMessageSuccess,
  dispatchResetStreamMessage: resetStreamMessage,
  resetAllStreamMessage,
  dispatchResetStreamConversation: resetStreamConversation
};

const connector = connect(mapStates, mapDispatch);

type PropsFromRedux = ConnectedProps<typeof connector>;

export function PublicStreamViewerWithChatbox({
  loggedIn,
  performer,
  user,
  streamSettings,
  activeConversation,
  dispatchResetStreamMessage,
  dispatchResetStreamConversation,
  dispatchLoadStreamMessages,
  dispatchGetStreamConversationSuccess
}: IProps & PropsFromRedux) {
  const [activeTab, setActiveTab] = useState('chat');
  const { optionForBroadcast = HLS } = streamSettings;

  const subscriberRef = useRef<any>(null);
  const joinRoomCheckRef = useRef(null);
  const timeoutCheckBlockRef = useRef(null);
  const activeConversationRef = useRef<any>();
  const ReportContentPopupRef = useRef<any>(null);
  const [currentUserRank, setRank] = useState(null);
  const router = useRouter();
  const [showReportContentPopup, setShowReportContentPopup] = useState(false);
  const [search, setSearch] = useState(false);
  const [reportCategories, setReportCategories] = useState([]);
  const [streamId, setStreamId] = useState('');
  const reportFile = useRef<any>(null);
  const [participant, setParticipant] = useState({
    members: [],
    total: 0
  });

  const { getSocket, connected, socketStatus } = useContext(SocketContext);
  const subscribe = async ({ performerId }) => {
    try {
      if (performer._id !== performerId) {
        return;
      }
      const resp = await streamService.joinPublicChat(performerId);
      const { sessionId } = resp.data;
      setStreamId(sessionId);
      if (optionForBroadcast === HLS) {
        subscriberRef.current?.playHLS(sessionId);
      } else if (optionForBroadcast === WEBRTC) {
        subscriberRef.current?.play(sessionId);
      }
    } catch (err) {
      const error = await Promise.resolve(err);
      message.error(getResponseError(error));
    }
  };

  const modelLeftHandler = ({ performerId }) => {
    if (performerId !== performer._id) {
      return;
    }

    subscriberRef.current?.stop();
    message.info(formatMessage('errModelLeftRoom'));
  };

  const userLeftRoomHandle = ({ username, conversationId }) => {
    if (activeConversationRef.current?.activeConversation?.data?._id === conversationId) {
      const leftMemberIndex = participant.members.findIndex((m) => m.username === username);
      if (leftMemberIndex > -1) {
        setParticipant({
          total: participant.total - 1,
          members: participant.members.splice(leftMemberIndex, 1)
        });
      }
    }
  };

  const onRoomChange = ({ total, members, conversationId }) => {
    if (activeConversationRef.current?.data?._id === conversationId) {
      setParticipant({
        total,
        members
      });
    }
  };

  const userBlockHandler = ({ performerId }) => {
    if (performerId === performer._id) {
      message.info(`${formatMessage('errHaveBeenBlocked')}!`);
      if (activeConversationRef.current) {
        const conversation = { ...activeConversationRef.current.data };
        const socket = getSocket();
        socket && socket.emit('public-stream/leave', {
          conversationId: conversation.data._id
        });
      }

      setTimeout(() => {
        window.location.href = '/';
      }, 3000);
    }
  };

  const intervalCheckBlock = async () => {
    try {
      if (timeoutCheckBlockRef.current) clearTimeout(timeoutCheckBlockRef.current);
      const resp = await performerService.checkBlock(performer._id);
      if (resp.data.blocked) {
        userBlockHandler({ performerId: performer._id });
      } else {
        timeoutCheckBlockRef.current = setTimeout(intervalCheckBlock, 15000);
      }
    } catch {
      timeoutCheckBlockRef.current = setTimeout(intervalCheckBlock, 15000);
    }
  };

  const modelUpdateStreamingStatusHander = ({ status, id }) => {
    if (id === performer._id) {
      setTimeout(() => {
        if (subscriberRef.current) {
          subscriberRef.current.poster(
            getPoster(status)
          );
        }
      }, 100);
    }
  };

  const onbeforeunload = () => {
    if (activeConversationRef.current) {
      const conversation = { ...activeConversationRef.current.data };
      const socket = getSocket();
      socket && socket.emit('public-stream/leave', {
        conversationId: conversation._id
      });
    }

    dispatchResetStreamConversation();
    dispatchResetStreamMessage();
  };

  const joinPeformerPublicRoom = async () => {
    try {
      const resp = await messageService.findPublicConversationPerformer(
        performer._id
      );

      if (loggedIn) {
        const rank = await performerService.checkUserRank(performer._id);
        setRank(rank.data);
      }

      const conversation = resp.data;
      if (conversation && conversation._id) {
        dispatchGetStreamConversationSuccess({ data: conversation });
        dispatchLoadStreamMessages({
          conversationId: conversation._id,
          limit: 25,
          offset: 0,
          type: conversation.type
        });
      } else {
        throw new Error(formatMessage('errNoBroadcastAvaiable'));
      }
    } catch (e) {
      const error = await Promise.resolve(e);
      message.error(getResponseError(error));
    }
  };

  const handleReport = async () => {
    if (!loggedIn) {
      message.error('Please login for report!');
      return;
    }
    setShowReportContentPopup(true);
    if (subscriberRef.current) {
      reportFile.current = await subscriberRef.current.startCaptureFunc();
    }
  };

  const handleReportContent = async (val) => {
    try {
      if (!reportFile.current) return;

      if (!streamId) {
        setShowReportContentPopup(false);
        message.error('Performer is not live');
        return;
      }

      await reportContentService.create({
        target: 'stream',
        targetId: streamId,
        source: 'user',
        sourceId: user._id || '',
        performerId: performer._id || '',
        title: val.title || '',
        description: val.description || '',
        status: 'reported',
        fileId: reportFile.current
      });
      setSearch(true);

      // reset textarea to blank after successful report content submission
      ReportContentPopupRef.current.setFieldsValue({
        description: ''
      });

      setShowReportContentPopup(false);
      message.success('Thank you for submitting the report. We will review your report soon!');
    } catch (e) {
      const error = await e;
      message.error(error.message || 'Error occured, please try again later');
    } finally {
      setSearch(false);
    }
  };

  const getReportCategory = async () => {
    try {
      const resp = await reportContentService.getReportCategoryList();
      setReportCategories(resp.data.data);
    } catch (e) {
      const error = await e;
      message.error(error.message || 'Error occured, please try again later');
    }
  };

  useEffect(() => {
    router.events.on('routeChangeStart', onbeforeunload);
    window.addEventListener('beforeunload', onbeforeunload);
    getReportCategory();

    return () => {
      router.events.off('routeChangeStart', onbeforeunload);
      window.removeEventListener('beforeunload', onbeforeunload);
    };
  }, []);

  useEffect(() => {
    if (!connected()) {
      joinRoomCheckRef.current = false;
    }

    // TODO - recheck and optimize me?
    if (!joinRoomCheckRef.current && connected() && activeConversation?.data?._id) {
      const socket = getSocket();
      socket.emit('public-stream/join', {
        conversationId: activeConversation.data._id
      });
      joinRoomCheckRef.current = true;
    }
  }, [socketStatus, activeConversation]);

  useEffect(() => {
    if (!performer) return null;

    joinPeformerPublicRoom();

    const { streamingStatus } = performer;
    subscriberRef.current.resetPlaybackVideo(
      getPoster(streamingStatus)
    );

    if (loggedIn) {
      intervalCheckBlock();
    }

    return () => {
      if (timeoutCheckBlockRef.current) {
        clearTimeout(timeoutCheckBlockRef.current);
      }
    };
  }, [performer]);

  useEffect(() => {
    activeConversationRef.current = activeConversation;
  }, [activeConversation]);

  return (
    <>
      <Header performer={performer} handleReport={handleReport} />
      <Row className={style['streaming-container']}>
        <Event
          event={STREAM_EVENT.JOIN_BROADCASTER}
          handler={subscribe}
        />
        <Event
          event={STREAM_EVENT.JOIN_BROADCASTER}
          handler={subscribe}
        />
        <Event
          event={STREAM_EVENT.MODEL_LEFT}
          handler={modelLeftHandler}
        />
        <Event
          event={STREAM_EVENT.USER_LEFT_ROOM}
          handler={userLeftRoomHandle}
        />
        <Event
          event={STREAM_EVENT.ROOM_INFORMATIOM_CHANGED}
          handler={onRoomChange}
        />
        <Event
          event={EVENT.BLOCK_USERS}
          handler={userBlockHandler}
        />
        <Event
          event={STREAM_EVENT.MODEL_UPDATE_STREAMING_STATUS}
          handler={modelUpdateStreamingStatusHander}
        />

        <Event
          event={STREAM_EVENT.MODEL_LEFT}
          handler={modelLeftHandler}
        />
        <Event
          event={STREAM_EVENT.USER_LEFT_ROOM}
          handler={userLeftRoomHandle}
        />
        <Event
          event={STREAM_EVENT.ROOM_INFORMATIOM_CHANGED}
          handler={onRoomChange}
        />
        <Event
          event={EVENT.BLOCK_USERS}
          handler={userBlockHandler}
        />
        <Event
          event={STREAM_EVENT.MODEL_UPDATE_STREAMING_STATUS}
          handler={modelUpdateStreamingStatusHander}
        />
        <Col lg={14} md={24} xs={24}>
          <LiveSubscriber
            ref={subscriberRef}
            configs={{
              isPlayMode: true,
              debug: process.env.DEBUG
            }}
            performer={performer}
            checkUserLogin={checkUserLogin(loggedIn, user)}
          />
          <Footer
            performer={performer}
            settings={streamSettings}
            onTabChange={(t) => setActiveTab(t)}
            activeTab={activeTab}
            totalParticipant={participant.total}
          />
          <StreamGoals streamId={activeConversation?.data?.streamId} conversationId={activeConversation?.data?._id} />
          <Crowdfunding performer={performer} />
        </Col>
        <Col lg={10} md={24} xs={24} hidden={activeTab === 'bio'} className="chatbox-public">
          <ChatBox
            activeConversation={activeConversation}
            currentPerformer={performer}
            members={participant.members}
            totalParticipant={participant.total}
            activeCommunityChat
            onTabChange={(t) => setActiveTab(t)}
          />
          <div className="user-ranking">
            {currentUserRank && (
              <UserRankCard rank={currentUserRank} />
            )}
          </div>
        </Col>
      </Row>
      {loggedIn && reportCategories
        && (
          <ReportContentPopup
            ref={ReportContentPopupRef}
            mediaContent={{ name: 'stream' }}
            showReportContentPopup={showReportContentPopup}
            submitting={search}
            hideReportContentPopup={() => setShowReportContentPopup(false)}
            handleReportContent={handleReportContent}
          />
        )}
    </>

  );
}

export default connector(PublicStreamViewerWithChatbox);
