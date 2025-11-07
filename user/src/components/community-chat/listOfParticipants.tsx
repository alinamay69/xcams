import {
  CloseCircleOutlined,
  CrownOutlined
} from '@ant-design/icons';
import { communityChatService } from '@services/commnunity-chat.service';
import { Tooltip } from 'antd';
import React, { useEffect, useRef, useState } from 'react';

import styles from './listOfParticipants.module.less';

interface Iprops {
  currentUser: any;
  data: any;
  handleBlockParticipant: Function;
}

export default function ListOfParticipants({
  currentUser,
  data,
  handleBlockParticipant
}: Iprops) {
  const [participants, setParticipants] = useState([]);

  const interval = useRef<any>();

  const search = async (conversationId) => {
    if (!conversationId) {
      setParticipants([]);
      return;
    }

    try {
      const resp = await communityChatService.listParticipant(conversationId);
      setParticipants(resp.data);
      interval.current = setTimeout(() => search(conversationId), 10 * 1000);
    } catch {
      clearTimeout(interval.current);
    }
  };

  useEffect(() => {
    clearTimeout(interval.current);
    search(data._id);

    return () => {
      clearTimeout(interval.current);
    };
  }, [data, currentUser]);

  // eslint-disable-next-line arrow-body-style
  useEffect(() => {
    return () => {
      clearTimeout(interval.current);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      style={{ padding: 10 }}
    >
      {participants.length > 0 && participants.map((participant) => (
        <div className={styles.participant}>
          <Tooltip title={participant.username || participant.displayName || 'N/A'}>
            <span className={styles['participant-name']}>
              {participant.username || participant.displayName || 'N/A'}
              {' '}
              {participant._id === data.performerId && <CrownOutlined />}
            </span>
          </Tooltip>
          {currentUser.isPerformer && participant._id !== data.performerId && (
          <Tooltip title="Block this user">
            <span
              className={styles['icon-delete']}
              onClick={() => handleBlockParticipant(participant._id, data._id)}
              aria-hidden
            >
              <CloseCircleOutlined className={styles['icon-close']} />
            </span>
          </Tooltip>
          )}
        </div>
      ))}
    </div>
  );
}
