import {
  DeleteOutlined, LoginOutlined,
  LogoutOutlined, SettingOutlined
} from '@ant-design/icons';
import { messageService } from '@services/message.service';
import {
  Dropdown, Menu, Tooltip
} from 'antd';
import { debounce } from 'lodash';
import { useRouter } from 'next/router';
import React, { useEffect, useState } from 'react';

import styles from './CommunityConversationListItem.module.less';

interface Iprops {
  currentUser: any;
  data: any;
  setActive: Function;
  selected: boolean;
  deleteTheConversation: Function;
  clearConversationHistory: Function;
  userLeaveTheConversation: Function;
  userJoinTheConversation: Function;
}

export default function CommunityConversationListItem({
  currentUser,
  data,
  setActive,
  selected,
  deleteTheConversation,
  clearConversationHistory,
  userLeaveTheConversation,
  userJoinTheConversation
}: Iprops) {
  const { pathname } = useRouter();

  const [notification, setNotification] = useState<any>({});

  const setDisable = debounce(async () => {
    await Promise.resolve(messageService.setDisable(data._id, !notification.disabled));
    setNotification((state: any) => ({ ...state, disabled: !notification.disabled }));
  }, 100);

  useEffect(() => {
    (async () => {
      if (pathname !== '/community-chat') return;
      const resp = await Promise.resolve(messageService.getNotification(data._id));
      setNotification(resp.data);
    })();
  }, []);

  const className = selected ? `${styles['conversation-list-item']} active` : styles['conversation-list-item'];
  const modelConversationSettings = (
    <Menu>
      <Menu.Item onClick={() => deleteTheConversation && deleteTheConversation(data._id)} aria-hidden>
        <span>
          <DeleteOutlined />
          {' '}
          Delete conversation
        </span>
      </Menu.Item>
      <Menu.Item>
        <span onClick={() => clearConversationHistory && clearConversationHistory(data._id)} aria-hidden>
          <DeleteOutlined />
          {' '}
          Clear conversation history
        </span>
      </Menu.Item>
      {notification && (
      <Menu.Item>
        <span onClick={setDisable} aria-hidden>
          {notification.disabled ? 'Acitve Notification' : 'Deactivate Notification'}
        </span>
      </Menu.Item>
      )}
    </Menu>
  );

  const userConversationSettings = (
    <Menu>
      <Menu.Item>
        <span onClick={() => userLeaveTheConversation(data._id)} aria-hidden>
          <LoginOutlined />
          {' '}
          Leave the conversation
        </span>
      </Menu.Item>
      <Menu.Item hidden>
        <span onClick={() => userJoinTheConversation(data._id)} aria-hidden>
          <LogoutOutlined />
          {' '}
          Join the conversation
        </span>
      </Menu.Item>
      {notification && (
      <Menu.Item>
        <span onClick={setDisable} aria-hidden>
          {notification.disabled ? 'Acitve Notification' : 'Deactivate Notification'}
        </span>
      </Menu.Item>
      )}
    </Menu>
  );

  return (
    <div
      aria-hidden="true"
      className={className}
    >
      <div className={styles.conversation} aria-hidden="true" onClick={() => setActive(data._id)}>
        <Tooltip title={data.name}>
          <span className={styles['conversation-name']}>{data.name || 'N/A'}</span>
        </Tooltip>
        {' '}
      </div>

      <div style={{ marginLeft: 'auto' }}>
        {currentUser?.isPerformer && currentUser?._id === data.performerId && (
          <Dropdown overlay={modelConversationSettings}>
            <SettingOutlined />
          </Dropdown>
        )}

        {pathname === '/community-chat' && currentUser?._id !== data.performerId && (
          <Dropdown overlay={userConversationSettings}>
            <SettingOutlined />
          </Dropdown>
        )}
      </div>
    </div>
  );
}
