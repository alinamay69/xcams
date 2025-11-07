import {
  AreaChartOutlined,
  DollarOutlined,
  HeartOutlined,
  LineChartOutlined,
  LogoutOutlined,
  MessageOutlined,
  SettingOutlined,
  UserOutlined
} from '@ant-design/icons';
import { FundsIcon } from '@components/common/base/icons';
import PrivateRequestDropdownMenu from '@components/streaming/private-request-dropdown-menu';
import { FormatTranslation } from '@components/translation/FormatTranslation';
import { roundBalance } from '@lib/utils';
import { logout } from '@redux/auth/actions';
import { countUnreadMessage } from '@redux/message/actions';
import { updateCurrentPerformerBalance } from '@redux/performer/actions';
import { currentUserSelector } from '@redux/selectors';
import { messageService } from '@services/message.service';
import {
  Avatar,
  Button, Dropdown, Menu, message, Tooltip
} from 'antd';
import Link from 'next/link';
import { useRouter } from 'next/router';
import useTranslation from 'next-translate/useTranslation';
import { useContext, useEffect, useRef } from 'react';
import { connect, ConnectedProps } from 'react-redux';
import { SocketContext } from 'src/socket';
import { updateCurrentUserBalance } from '@redux/user/actions';

const mapStates = (state: any) => ({
  loggedIn: state.auth.loggedIn,
  currentUser: currentUserSelector(state),
  tipSound: state.settings.tipSound || '/sounds/default-audio.mp3',
  totalUnreadMessage: state.message.totalUnreadMessage
});

const mapDispatch = {
  dispatchLogout: logout,
  dispatchUpdateCurrentPerformerBalance: updateCurrentPerformerBalance,
  dispatchCountUnreadMessage: countUnreadMessage,
  dispatchUpdateCurrentUserBalance: updateCurrentUserBalance,
};

const connector = connect(mapStates, mapDispatch);

type PropsFromRedux = ConnectedProps<typeof connector>;

const EVENT = {
  RECEIVED_PRIVATE_CHAT_REQUEST: 'private-chat-request',
  NOTIFY_READ_MESSAGE: 'nofify_read_messages_in_conversation',
  TIPPED: 'tipped',
  SEND_GIFT: 'send-gift',
  PURCHASED_ITEM: 'purchase_media_item_success',
  SUBSCRIPTION: 'new_subscription',
  PRIVATE_MESSAGE: 'private_message'
};

function RightHeaderContent({
  loggedIn,
  currentUser,
  tipSound,
  totalUnreadMessage,
  dispatchLogout,
  dispatchUpdateCurrentPerformerBalance,
  dispatchCountUnreadMessage,
  dispatchUpdateCurrentUserBalance
}: PropsFromRedux) {
  const { getSocket, socketStatus, connected } = useContext(SocketContext);
  const router = useRouter();
  const audio = useRef<HTMLAudioElement>(null);
  const { t } = useTranslation();

  const sendTipHandler = ({ senderInfo, netPrice, token }) => {
    message.success(
      `${senderInfo?.displayName || senderInfo.username || 'N/A'} has tipped ${token?.toFixed(2)} tokens. You have received ${netPrice?.toFixed(2)}`,
      10
    );
    dispatchUpdateCurrentPerformerBalance(netPrice);
    audio.current?.play();
  };

  const sendGiftHandler = ({ senderInfo, netPrice, token }) => {
    message.success(
      `${senderInfo.username} sent a gift of ${token?.toFixed(2)} tokens. You have received ${netPrice?.toFixed(2)}`,
      10
    );
    dispatchUpdateCurrentPerformerBalance(netPrice);
    audio.current?.play();
  };

  const newPurchasedItem = ({ netPrice, transaction }) => {
    if (transaction.type !== 'sale_custom_video') {
      message.success('A content has been purchased, please check your orders menu', 10);
    } else {
      message.success(t('common:aContentHasBeenPurchased'), 10);
    }
    dispatchUpdateCurrentPerformerBalance(netPrice);
    audio.current?.play();
  };

  const newSubscription = ({ senderInfo }) => {
    message.success(`${senderInfo.username} subscription you`);
    audio.current?.play();
  };

  const handleMessage = ({ total }) => {
    dispatchCountUnreadMessage(total);
  };

  const handleCommunityChatMessage = ({ conversation }) => {
    message.success(`${conversation.name} new message`);
  };

  const updateBalanceHandler = ({ type, recipientId, token }) => {
    if (type === 'user' && currentUser?._id.toString() === recipientId.toString()) {
      message.success(`You spent ${token} tokens on a private message`);
      dispatchUpdateCurrentUserBalance(-token);
    }

    if (type === 'performer' && currentUser?._id.toString() === recipientId.toString()) {
      message.success(`You received ${token?.toFixed(2)} tokens from the private message`);
      dispatchUpdateCurrentPerformerBalance(token);
    }
  }

  const handleConnect = () => {
    const socket = getSocket();
    if (!socket) return;

    if (currentUser?.role === 'performer') {
      socket.on(EVENT.TIPPED, sendTipHandler);
      socket.on(EVENT.SEND_GIFT, sendGiftHandler);
      socket.on(EVENT.PURCHASED_ITEM, newPurchasedItem);
      socket.on(EVENT.SUBSCRIPTION, newSubscription);
    }
    socket.on(EVENT.NOTIFY_READ_MESSAGE, handleMessage);
    socket.on('new_community_chat_message', handleCommunityChatMessage);
    socket.on(EVENT.PRIVATE_MESSAGE, updateBalanceHandler);
  };

  const handleDisconnect = () => {
    const socket = getSocket();
    if (!socket) return;

    socket.off(EVENT.TIPPED, sendTipHandler);
    socket.off(EVENT.SEND_GIFT, sendGiftHandler);
    socket.off(EVENT.PURCHASED_ITEM, newPurchasedItem);
    socket.off(EVENT.NOTIFY_READ_MESSAGE, handleMessage);
    socket.off(EVENT.SUBSCRIPTION, newSubscription);
    socket.off('new_community_chat_message', handleCommunityChatMessage);
    socket.off(EVENT.PRIVATE_MESSAGE, updateBalanceHandler);
  };

  useEffect(() => {
    audio.current = new Audio(tipSound);
    audio.current.volume = 0.5;
  }, []);

  useEffect(() => {
    if (!connected()) return handleDisconnect();

    handleConnect();

    return handleDisconnect;
  }, [socketStatus]);

  const handleCountUnreadMessage = async () => {
    const resp = await messageService.countTotalUnread();
    dispatchCountUnreadMessage(resp.data.total);
  };

  useEffect(() => {
    if (!loggedIn) return;

    handleCountUnreadMessage();
  }, [loggedIn]);

  if (!loggedIn) {
    return (
      <Button
        className="btn-login"
        onClick={() => router.push('/auth/login/user', '/auth/login/user')}
      >
        <FormatTranslation id="common:login" />
      </Button>
    );
  }

  const getLink = (label, href) => (
    <Link href={href}>
      <a>{label}</a>
    </Link>
  );

  const userDropdownMenuItems = [
    {
      label: getLink(t('common:profile'), '/account/user/account-settings'),
      icon: <SettingOutlined className="primary-icon" />,
      key: 'settings'
    },
    {
      label: getLink(t('common:myFavorites'), '/account/user/favorites'),
      icon: <HeartOutlined className="primary-icon" />,
      key: 'favorite'
    },
    {
      label: getLink(t('common:fundsTokens'), '/account/user/funds-tokens'),
      icon: <span className="anticon primary-icon"><FundsIcon /></span>,
      key: 'funds'
    },
    {
      label: getLink(t('common:messagesUnread', { totalUnreadMessage: totalUnreadMessage || 0 }), '/messages'),
      icon: <MessageOutlined className="primary-icon" />,
      key: 'message'
    },
    {
      label: getLink('Community Chat', '/community-chat'),
      icon: <MessageOutlined className="primary-icon" />,
      key: 'community_chat'
    }
  ];

  const performerDropdownMenuItems = [
    {
      label: getLink(t('common:profile'), '/account/performer/profile'),
      icon: <UserOutlined className="primary-icon" />,
      key: 'profile'
    },
    {
      label: getLink(t('common:accountSettings'), '/account/performer/account-settings'),
      icon: <SettingOutlined className="primary-icon" />,
      key: 'account-settings'
    },
    {
      label: getLink(t('common:messagesUnread', { totalUnreadMessage: totalUnreadMessage || 0 }), '/messages'),
      icon: <MessageOutlined className="primary-icon" />,
      key: 'message'
    },
    {
      label: getLink('Community Chat', '/community-chat'),
      icon: <MessageOutlined className="primary-icon" />,
      key: 'community_chat'
    },
    {
      label: getLink('Crowdfunding', '/account/performer/crowdfunding'),
      icon: <DollarOutlined className="primary-icon" />,
      key: 'crowdfunding'
    },
    {
      label: getLink('Statistical', '/model/statistical'),
      icon: <AreaChartOutlined className="primary-icon" />,
      key: 'statistical'
    },
    {
      label: getLink('Monthly Trends', '/model/monthly-trends'),
      icon: <LineChartOutlined className="primary-icon" />,
      key: 'monthly-trends'
    }
  ];

  const studioDropdownMenuItems = [
    {
      label: getLink(t('common:accountSettings'), '/studio/account-settings'),
      icon: <SettingOutlined className="primary-icon" />,
      key: 'account-settings'
    }
  ];

  let dropDownMenuItems = [];
  let balanceHref = '#';
  switch (currentUser?.role) {
    case 'user':
      dropDownMenuItems = userDropdownMenuItems;
      balanceHref = '/account/user/funds-tokens';
      break;
    case 'performer':
      dropDownMenuItems = performerDropdownMenuItems;
      balanceHref = '/account/performer/payout-requests';
      break;
    case 'studio':
      dropDownMenuItems = studioDropdownMenuItems;
      balanceHref = '/studio/payout-requests';
      break;
    default: break;
  }
  dropDownMenuItems.push({
    label: <span role="button" onClick={dispatchLogout} tabIndex={0}>Log out</span>,
    icon: <LogoutOutlined className="primary-icon" />,
    key: 'logout'
  });

  return (
    <>
      <Link
        href={balanceHref}
      >
        <a>
          <Tooltip
            title={`${(currentUser.balance && currentUser.balance.toFixed(2)) || 0} Tokens`}
          >
            <Button
              className="btn-tokens"
            >
              {`${roundBalance(currentUser?.balance || 0)} Tokens`}
            </Button>
          </Tooltip>
        </a>
      </Link>
      {currentUser.role === 'performer' && <PrivateRequestDropdownMenu />}
      <Dropdown
        overlay={(
          <Menu key="menu-right-content" items={dropDownMenuItems} />
        )}
      >
        <Avatar
          style={{
            margin: '0 10px',
            cursor: 'pointer',
            background: '#ffffff',
            minWidth: '32px'
          }}
          src={currentUser?.avatar || '/default-user-icon.png'}
        />
      </Dropdown>
    </>
  );
}

export default connector(RightHeaderContent);
