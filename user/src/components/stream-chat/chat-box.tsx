import { GiftList } from '@components/gifts';
import StreamMessenger from '@components/stream-chat/Messenger';
import UserList from '@components/stream-chat/UserList';
import { formatMessage } from '@components/translation/FormatTranslation';
import dynamic from 'next/dynamic';
import React, { useEffect, useState } from 'react';
import { TabPane, Tabs } from 'src/components/common/base/tabs';
import { IPerformer, IUser } from 'src/interfaces';

import style from './chat-box.module.less';

const CommunityConversationPublicList = dynamic(() => import('@components/community-chat').then((mod) => mod.CommunityConversationPublicList), { ssr: false });

interface IProps {
  totalParticipant?: number;
  activeConversation?: any;
  currentPerformer?: IPerformer;
  members?: IUser[];
  onBlockUser?: Function;
  activeCommunityChat?: boolean;
  activeTab?: string;
  onTabChange?: Function;
}
function ChatBox({
  activeConversation = null,
  totalParticipant = 0,
  currentPerformer = null,
  members = [],
  onBlockUser = () => {},
  activeCommunityChat = false,
  activeTab = 'chat',
  onTabChange = () => {}
}: IProps) {
  const [tb, setTb] = useState(activeTab);

  useEffect(() => {
    setTb(activeTab);
  }, [activeTab]);

  return (
    <div className={style['conversation-stream']}>
      <Tabs
        defaultActiveKey={tb}
        activeKey={tb}
        onChange={(tab) => {
          setTb(tb);
          onTabChange(tab);
        }}
      >
        <TabPane tab={formatMessage('chat')} key="chat">
          {activeConversation?.data?.streamId && (
            <StreamMessenger
              streamId={activeConversation.data.streamId}
            />
          )}
        </TabPane>
        <TabPane tab={`${formatMessage('userUpcase')} (${totalParticipant || 0})`} key="user">
          <UserList
            currentPerformer={currentPerformer}
            members={members}
            onBlocked={onBlockUser}
          />
        </TabPane>
        {currentPerformer && currentPerformer.activateGiftGiving && (
          <TabPane tab="Gifts" key="gifts">
            <GiftList
              currentPerformer={currentPerformer}
            />
          </TabPane>
        )}
        {activeCommunityChat && activeConversation?.data?.performerId && (
        <TabPane tab="Community Chat" key="community_chat">
          <CommunityConversationPublicList performerId={activeConversation.data.performerId} />
        </TabPane>
        )}
      </Tabs>
    </div>
  );
}

export default ChatBox;
