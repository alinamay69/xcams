import StreamStatusUpdateForm from '@components/performer/stream-status-update-form';
import ChatBox from '@components/stream-chat/chat-box';
import Publishing from '@components/streaming/publishing';
import { formatMessage, FormatTranslation } from '@components/translation/FormatTranslation';
import { getResponseError } from '@lib/utils';
import {
  getStreamConversationSuccess, loadStreamMessages, resetStreamConversation, resetStreamMessage
} from '@redux/stream-chat/actions';
import { messageService } from '@services/message.service';
import { streamService } from '@services/stream.service';
import {
  Button, ButtonProps, Col, message, Modal, Row, Select,
  Space
} from 'antd';
import { useRouter } from 'next/router';
import {
  RefAttributes,
  useContext, useEffect, useRef, useState
} from 'react';
import { connect, ConnectedProps } from 'react-redux';
import { WEBRTC_ADAPTOR_INFORMATIONS } from 'src/antmedia/constants';
import { IPerformer, PublishingMethod } from 'src/interfaces';
import { Event, SocketContext } from 'src/socket';

import GoalsForm from './goals-form';
// import GoalsForm from './goals-form';
import style from './model-public-stream-with-chatbox.module.less';
import { LivePublisher } from './publisher';

// eslint-disable-next-line no-shadow
enum EVENT_NAME {
  ROOM_INFORMATIOM_CHANGED = 'public-room-changed',
  USER_LEFT_ROOM = 'USER_LEFT_ROOM'
}

type Props = {
  performer: IPerformer;
}

const mapStates = (state) => ({
  ui: state.ui,
  streamSettings: state.streaming.settings,
  loggedIn: state.auth.loggedIn,
  activeConversation: state.streamMessage.activeConversation
});

const mapDispatch = {
  dispatchLoadStreamMessages: loadStreamMessages,
  dispatchGetStreamConversationSuccess: getStreamConversationSuccess,
  dispatchResetStreamMessage: resetStreamMessage,
  dispatchResetStreamConversation: resetStreamConversation
};

const connector = connect(mapStates, mapDispatch);

type PropsFromRedux = ConnectedProps<typeof connector>;

function ModelPublicStreamWithChatbox({
  performer,
  activeConversation,
  dispatchGetStreamConversationSuccess,
  dispatchResetStreamConversation,
  dispatchLoadStreamMessages,
  dispatchResetStreamMessage
}: Props & PropsFromRedux) {
  const { getSocket, socketStatus, connected } = useContext(SocketContext);
  const router = useRouter();
  const publisherRef = useRef<any>(null);
  const btnRef = useRef<HTMLElement>(null);
  let liveStreamCategoryIds = [] as any;
  const joinRoomCheckRef = useRef(null);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(false);
  const [initialized, setInitialized] = useState(false);
  const [publishStarted, setPublishStarted] = useState(false);
  const [method, setMethod] = useState<PublishingMethod>(null);
  const [participant, setParticipant] = useState({
    members: [],
    total: 0
  });
  const [categories, setCategories] = useState(null);
  const [streamId, setStreamId] = useState('');
  const activeConversationRef = useRef<any>();
  const refMethod = useRef<PublishingMethod>();
  const [selectCategoryModal, setSelectCategoryModal] = useState(false);

  const webrtcCallback = async (info: WEBRTC_ADAPTOR_INFORMATIONS) => {
    if (activeConversation?.data) {
      if (info === WEBRTC_ADAPTOR_INFORMATIONS.INITIALIZED) {
        setInitialized(true);
        try {
          setLoading(true);
          const resp = await streamService.goLive({
            categoryIds: liveStreamCategoryIds || []
          });
          publisherRef.current.publish(resp.data.sessionId);
        } catch (e) {
          const error = await Promise.resolve(e);
          message.error(getResponseError(error));
          setLoading(false);
        }
      } else if (info === WEBRTC_ADAPTOR_INFORMATIONS.PUBLISH_STARTED || info === WEBRTC_ADAPTOR_INFORMATIONS.SESSION_RESTORED_DESCRIPTION) {
        setPublishStarted(true);
        setLoading(false);
        const socket = getSocket();
        socket.emit('public-stream/live', {
          conversationId: activeConversation.data._id
        });
      } else if (info === WEBRTC_ADAPTOR_INFORMATIONS.PUBLISH_FINISHED) {
        setLoading(false);
        setPublishStarted(false);
      } else if (info === WEBRTC_ADAPTOR_INFORMATIONS.CLOSED) {
        // setLoading(false);
        // setPublishStarted(false);
        // setInitialized(false);
      }
    }
  };

  const roomChangeHandler = ({ total, members, conversationId }) => {
    if (activeConversationRef.current?.data?._id === conversationId) {
      setParticipant({ total, members });
    }
  };

  const userLeftRoomHandler = ({ username, conversationId }) => {
    if (activeConversationRef.current?.data?._id === conversationId) {
      const { total, members } = participant;
      const member = members.find((m) => m.username === username);
      member && setParticipant({
        total: total - 1,
        members: members.filter((m) => m.username !== username)
      });
    }
  };

  const joinPublicRoom = async () => {
    try {
      setFetching(true);
      const resp = await streamService.goLive();
      const { conversation, sessionId } = resp.data;
      if (conversation && conversation._id) {
        // this.publisherRef && this.publisherRef.start();
        dispatchGetStreamConversationSuccess({ data: conversation });
        dispatchLoadStreamMessages({
          conversationId: conversation._id,
          limit: 25,
          offset: 0,
          type: conversation.type
        });
      }
      setStreamId(sessionId);
    } catch (e) {
      const error = await Promise.resolve(e);
      message.error(getResponseError(error));
    } finally {
      setFetching(false);
    }
  };

  const leavePublicRoom = () => {
    if (activeConversationRef.current) {
      const conversation = { ...activeConversationRef.current.data };
      const socket = getSocket();
      if (refMethod.current !== 'RTMP') {
        socket && socket.emit('public-stream/leave', {
          conversationId: conversation._id
        });
      }
      dispatchResetStreamMessage();
      dispatchResetStreamConversation();
    }

    if (btnRef.current) {
      // btnRef.current.remove();
    }
  };

  const start = async (methodStream: PublishingMethod) => {
    try {
      setSelectCategoryModal(false);
      setMethod(methodStream);
      refMethod.current = methodStream;
      if (method === 'WebRTC') {
        publisherRef.current && publisherRef.current.start(methodStream);
      }
    } catch (e) {
      const error = await Promise.resolve(e);
      message.error(getResponseError(error));
    }
  };

  const stop = () => {
    if (!initialized || !publishStarted) {
      window.location.reload();
      return;
    }

    if (window.confirm(`${formatMessage('wrnStopStream')}`)) {
      leavePublicRoom();
      window.location.reload();
    }
  };

  const searchCategories = async () => {
    try {
      const resp = await streamService.search({ limit: 999 });
      await setCategories(resp.data.data);
    } catch (e) {
      message.error('An error occurred, please try again!');
    }
  };

  const removeAllMessages = async () => {
    if (
      !activeConversation.data
      || performer._id !== activeConversation.data.performerId
    ) {
      return;
    }

    try {
      if (!window.confirm(`${formatMessage('wrnRemoveChat')}?`)) {
        return;
      }
      await messageService.deleteAllMessageInConversation(
        activeConversation.data._id
      );
      dispatchResetStreamMessage({ conversationId: activeConversation.data._id });
    } catch (e) {
      const error = await Promise.resolve(e);
      message.error(getResponseError(error));
    }
  };

  const onbeforeunload = () => {
    leavePublicRoom();
  };

  const onBlockUser = (u) => {
    const index = participant.members.findIndex((p) => p._id === u.userId);
    if (index > -1) {
      const members = [...participant.members];
      const total = participant.total - 1;
      members.splice(index, 1);
      setParticipant({
        members,
        total: total < 0 ? 0 : total
      });
    }
  };

  const onCategoryChange = (val) => {
    liveStreamCategoryIds = val;
  };

  const modalCancel = () => {
    setSelectCategoryModal(false);
  };

  const btnProps: ButtonProps & RefAttributes<HTMLElement> = {
    ref: btnRef,
    loading,
    disabled: fetching,
    block: true,
    hidden: true
  };

  if (initialized && publishStarted) {
    btnProps.type = 'text';
    btnProps.style = { background: 'black', color: 'white' };
    btnProps.children = formatMessage('stopBroadcasting');
    btnProps.onClick = stop;
    btnProps.hidden = false;
  } else {
    btnProps.type = 'primary';
    btnProps.children = 'Start broadcasting';
    btnProps.onClick = () => start;
  }

  useEffect(() => {
    window.addEventListener('beforeunload', onbeforeunload);
    router.events.on('routeChangeStart', onbeforeunload);

    return () => {
      window.removeEventListener('beforeunload', onbeforeunload);
      router.events.off('routeChangeStart', onbeforeunload);
    };
  }, []);

  useEffect(() => {
    joinPublicRoom();
    searchCategories();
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
    activeConversationRef.current = activeConversation;
  }, [activeConversation]);

  return (
    <>
      <Row className={style['public-stream-with-chatbox']}>
        <Event
          event={EVENT_NAME.ROOM_INFORMATIOM_CHANGED}
          handler={roomChangeHandler}
        />
        <Event
          event={EVENT_NAME.USER_LEFT_ROOM}
          handler={userLeftRoomHandler}
        />
        <Col xs={24} sm={24} md={12}>
          <StreamStatusUpdateForm status={performer.streamingTitle} />

          <div className="stream-box-model">
            <LivePublisher
              ref={publisherRef}
              onChange={webrtcCallback}
              configs={{
                debug: process.env.DEBUG === 'true',
                bandwidth: 900,
                localVideoId: 'publisher'
              }}
            />
            <div className="stream-footer-mobile">
              <Space>
                <Button {...btnProps} />
                {(!initialized || !publishStarted) && (
                <Publishing
                  loading={loading || fetching}
                  streamId={streamId}
                  publishWithWebRTC={() => start('WebRTC')}
                  publishWithRTMP={() => start('RTMP')}
                  setCategory={() => setSelectCategoryModal(true)}
                  method={method}
                />
                )}
              </Space>
            </div>
          </div>

        </Col>
        <Col xs={24} sm={24} md={12}>
          <ChatBox
            activeConversation={activeConversation}
            members={participant.members}
            totalParticipant={participant.total}
            currentPerformer={performer}
            onBlockUser={onBlockUser}
            // userRanking={currentUserRank}
          />
          {activeConversation?.data && (
          <div style={{ margin: '10px' }}>
            <Button
              type="primary"
              onClick={removeAllMessages}
            >
              <FormatTranslation id="common:clearMessageHistory" />
            </Button>
          </div>
          )}
          {activeConversation.data?.streamId && (
            <GoalsForm
              streamId={activeConversation.data.streamId}
              conversationId={activeConversation?.data?._id}
            />
          )}
        </Col>
      </Row>
      <Modal
        title={formatMessage('pleaseSelectLivestreamCategory')}
        onOk={() => start('WebRTC')}
        onCancel={modalCancel}
        visible={selectCategoryModal}
      >
        <Select
          mode="multiple"
          style={{ width: '100%' }}
          onChange={onCategoryChange}
        >
          {categories?.map((category) => (
            <Select.Option value={category._id} key={category._id}>
              {category.name}
            </Select.Option>
          ))}
        </Select>
      </Modal>
    </>
  );
}
ModelPublicStreamWithChatbox.layout = 'stream';
export default connector(ModelPublicStreamWithChatbox);
