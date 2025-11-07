import { getResponseError, redirect } from '@lib/utils';
import {
  getStreamConversationSuccess,
  resetStreamConversation,
  resetStreamMessage
} from '@redux/stream-chat/actions';
import { updateActivePerformer } from '@redux/streaming/actions';
import { updateCurrentUserBalance } from '@redux/user/actions';
import {
  Col, List,
  message, Row
} from 'antd';
import dynamic from 'next/dynamic';
import Head from 'next/head';
import { useRouter } from 'next/router';
import nextCookie from 'next-cookies';
import useTranslation from 'next-translate/useTranslation';
import {
  forwardRef,
  useCallback,
  useContext, useEffect, useRef, useState
} from 'react';
import { connect, ConnectedProps, useDispatch } from 'react-redux';
import {
  IPerformer
} from 'src/interfaces';
import {
  performerService, settingService, streamService, transactionService
} from 'src/services';
import { Event, SocketContext } from 'src/socket';

import style from './style.module.less';

const ListItem = dynamic(() => import('@components/common/base/list-item'), { ssr: false });
const ChatBox = dynamic(() => import('@components/stream-chat/chat-box'), { ssr: false });
const Header = dynamic(() => import('@components/streaming/header'), { ssr: false });
const PrivateStreaming = dynamic(() => import('@components/streaming/private-streaming-container'), { ssr: false });

const ForwardRefPrivateStreaming = forwardRef<any, any>((props, ref) => <PrivateStreaming {...props} innerRef={ref} />);

// eslint-disable-next-line no-shadow
enum EVENT {
  JOINED_THE_ROOM = 'JOINED_THE_ROOM',
  JOIN_ROOM = 'JOIN_ROOM',
  LEAVE_ROOM = 'LEAVE_ROOM',
  STREAM_INFORMATION_CHANGED = 'private-stream/streamInformationChanged',
  MODEL_JOIN_ROOM = 'MODEL_JOIN_ROOM',
  SEND_PAID_TOKEN = 'SEND_PAID_TOKEN'
}

const mapStateToProps = (state) => ({
  user: state.user.current,
  activeConversation: state.streamMessage.activeConversation
});
const mapDispatches = {
  dispatchGetStreamConversationSuccess: getStreamConversationSuccess,
  dispatchResetStreamMessage: resetStreamMessage,
  dispatchUpdateBalance: updateCurrentUserBalance,
  dispatchResetStreamConversation: resetStreamConversation
};

const connector = connect(mapStateToProps, mapDispatches);

type PropsFromRedux = ConnectedProps<typeof connector>;

type Props = {
  performer: IPerformer;
  // autoRequest?: boolean;
};

function UserPrivateChat({
  // autoRequest = false,
  performer,
  user,
  activeConversation,
  dispatchUpdateBalance,
  dispatchGetStreamConversationSuccess,
  dispatchResetStreamConversation,
  dispatchResetStreamMessage
}: Props & PropsFromRedux) {
  const dispatch = useDispatch();
  const streamRef = useRef(null);
  const activeConversationRef = useRef(activeConversation);
  const interval = useRef(null);
  const [roomJoined, setRoomJoined] = useState(false);
  const [modelJoined, setModelJoined] = useState(false);
  const [participant, setParticipant] = useState({
    total: 0,
    members: []
  });
  const [callTime, setCallTime] = useState(0);
  const [paidToken, setPaidToken] = useState(0);
  const { t } = useTranslation();
  const [requesting, setRequesting] = useState(false);
  const { getSocket } = useContext(SocketContext);
  const [settings, setSetting] = useState(null);
  const router = useRouter();

  const getSettingKeys = async () => {
    const metaSettings = await settingService.valueByKeys([
      'defaultPrivateCallImage'
    ]);
    setSetting(metaSettings.data);
  };

  const dataSource = [
    {
      title: t('common:callTime'),
      description: t('common:callTimeWithMinutes', { callTime })
    },
    {
      title: t('common:status'),
      description: roomJoined ? t('common:live') : ''
    },
    {
      title: t('common:paidToken'),
      description: t('common:paidTokenCharge', { paidToken })
    },
    {
      title: t('common:tokenPerMinute'),
      description: t('common:paidTokenCharge', { groupCallPrice: performer.groupCallPrice }) || 'N/A'
    }
  ];

  const leaveSession = () => {
    dispatchResetStreamMessage();

    if (activeConversationRef.current?.data) {
      const socket = getSocket();
      socket.emit(EVENT.LEAVE_ROOM, {
        conversationId: activeConversationRef.current.data._id
      });
    }

    if (interval.current) {
      clearInterval(interval.current);
    }

    dispatchResetStreamConversation();
    setRoomJoined(false);
    setParticipant({
      total: 0,
      members: []
    });
  };

  const sendRequest = async () => {
    try {
      setRequesting(true);
      const resp = await streamService.requestPrivateChat(performer._id);
      const { sessionId, conversation } = resp.data;
      dispatchGetStreamConversationSuccess({
        data: conversation
      });

      message.success(`${t('common:hasBeenSentPrivateRequest')}!`);

      streamRef.current.start(sessionId, conversation._id);

      const socket = getSocket();
      socket.emit(EVENT.JOIN_ROOM, {
        conversationId: conversation._id
      });
      setRequesting(false);
    } catch (e) {
      const error = await Promise.resolve(e);
      message.error(getResponseError(error));
      setRequesting(false);
    }
  };

  const roomJoinedHandler = ({ total, members, conversationId }) => {
    if (activeConversationRef.current?.data?._id === conversationId) {
      setRoomJoined(true);
      setCallTime(0);
      setParticipant({
        total,
        members
      });
    }
  };

  const stopBroadcast = () => {
    streamRef.current?.stop();
    message.info(t('common:redirectToProfile', { username: performer.username }));
    setTimeout(() => {
      window.location.href = '/';
    }, 5 * 1000);
  };

  const sendPaidToken = async (conversationId: string) => {
    try {
      await transactionService.sendPaidToken(conversationId);
      setPaidToken((prevState) => prevState + performer.privateCallPrice);
      dispatchUpdateBalance((performer.privateCallPrice * (-1)));
    } catch (err) {
      const error = await Promise.resolve(err);
      if (error.statusCode === 400) {
        message.error(`${t('common:errNotEnoughTokens')}.`);
      }
      interval.current && clearInterval(interval.current);
      // something else, stop and redirect to others
      stopBroadcast();
    }
  };

  const handleModelJoinRoom = ({ conversationId }) => {
    if (activeConversationRef.current?.data?._id === conversationId) {
      message.success(`${t('common:modelJoinRoom')}!`);
      setModelJoined(true);
      if (user.balance < performer.privateCallPrice) {
        message.warn(`${t('common:wrnNotEnoughToken')}!`);
        setTimeout(() => window.location.reload(), 5 * 1000);
      } else {
        sendPaidToken(conversationId);
        interval.current = setInterval(() => {
          setCallTime((prevState) => prevState + 1);
          sendPaidToken(conversationId);
        }, 60 * 1000);
      }
    }
  };

  const handlerInfoChange = ({ total, members, conversationId }) => {
    if (activeConversationRef.current?.data?._id === conversationId) {
      setParticipant({
        total,
        members
      });
    }
  };

  const onbeforeunload = () => {
    leaveSession();
  };

  const onStreamRefChange = useCallback((node) => {
    streamRef.current = node;
    // auto start stream
    // if (node) {
    //   // DOM node referenced by ref has changed and exists
    //   sendRequest();
    // }
  }, []);

  useEffect(() => {
    activeConversationRef.current = activeConversation;
    dispatch(updateActivePerformer(performer));
  }, [activeConversation]);

  useEffect(() => {
    getSettingKeys();
    window.addEventListener('beforeunload', onbeforeunload);
    router.events.on('routeChangeStart', onbeforeunload);

    return () => {
      window.removeEventListener('beforeunload', onbeforeunload);
      router.events.off('routeChangeStart', onbeforeunload);
    };
  }, []);
  return (
    <>
      <Head>
        <title>{t('common:privateChat')}</title>
      </Head>
      <Event
        event={EVENT.STREAM_INFORMATION_CHANGED}
        handler={handlerInfoChange}
      />
      <Event
        event={EVENT.JOINED_THE_ROOM}
        handler={roomJoinedHandler}
      />
      <Event
        event={EVENT.MODEL_JOIN_ROOM}
        handler={handleModelJoinRoom}
      />
      <>
        <Header performer={performer} />
        <Row>
          <Col lg={12} md={12} xs={24}>

            {performer.isOnline && !roomJoined
              && (
              <div className={style['txt-show-chat']}>
                <div
                  className="bg-full-stream"
                  style={{
                    backgroundImage: `url(${settings?.defaultPrivateCallImage})`
                  }}
                />
                <div>
                  <img src={performer.avatar} alt={performer.username} />
                  <p>Private streaming</p>
                  Per minute:
                  {performer.privateCallPrice || 'NA'}
                  {' '}
                  token(s)
                </div>
              </div>
              )}
            {performer.isOnline && roomJoined
              && (
              <>
                <List
                  dataSource={dataSource}
                  className={style['list-item-private']}
                  renderItem={(item) => (
                    <ListItem
                      description={item.description}
                      title={item.title}
                    />
                  )}
                />
                {!modelJoined && (
                <div className={style['load-model-request']}>
                  <div>
                    <img src={performer.avatar} alt={performer.username} />
                    <p>
                      Request private streaming
                      {' '}
                      <div className="loader">
                        <span />
                        <span />
                        <span />
                      </div>
                    </p>
                  </div>
                </div>
                )}

              </>
              )}
            {!performer.isOnline && (
            <div className={style['txt-show-chat']}>
              <div
                className="bg-full-stream"
                style={{
                  backgroundImage: `url(${settings?.defaultPrivateCallImage})`
                }}
              />
              <div>
                <img src={performer.avatar} alt={performer.username} />
                <p>
                  {performer.username}
                  {' '}
                  is Offline
                </p>
              </div>
            </div>
            )}
            <ForwardRefPrivateStreaming
              ref={onStreamRefChange}
              configs={{
                localVideoId: 'private-publisher'
              }}
              onClick={sendRequest}
              requesting={requesting}
              performer={performer}
              requestFromUser
            />
            {/* <Footer performer={performer} settings={streamSettings} inPrivateChat /> */}

          </Col>
          <Col lg={12} xs={24} md={12}>
            <ChatBox
              activeConversation={activeConversation}
              currentPerformer={performer}
              totalParticipant={participant.total}
              members={participant.members}
            />
          </Col>
        </Row>
      </>
    </>
  );
}

UserPrivateChat.authenticate = true;
UserPrivateChat.layout = 'stream';

UserPrivateChat.getInitialProps = async (ctx) => {
  try {
    const { query } = ctx;
    if (typeof window !== 'undefined' && query.performer) {
      return {
        performer: JSON.parse(query.performer)
      };
    }

    const { token } = nextCookie(ctx);
    const headers = { Authorization: token };
    const resp = await performerService.details(query.username, headers);
    const performer = resp.data;
    if (performer.isBlocked) {
      redirect('/403', ctx);
      return {};
    }

    return {
      performer
    };
  } catch (e) {
    redirect('/', ctx);
    return {};
  }
};

export default connector(UserPrivateChat);
