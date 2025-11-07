import { DeleteOutlined } from '@ant-design/icons';
import moment from 'moment';
import React from 'react';

import style from './Message.module.less';

interface Iprops {
  isMine: boolean;
  startsSequence: boolean;
  showTimestamp: boolean;
  endsSequence: boolean;
  data: any;
  currentUser: any;
  handleDeleteMessage: Function;
}

export default function Message(props: Iprops) {
  const {
    data, isMine, startsSequence, endsSequence, showTimestamp, currentUser, handleDeleteMessage
  } = props;

  const friendlyTimestamp = moment(data.createdAt).format('LLLL');

  return (
    <div
      className={[
        `${style.message}`,
        `${isMine ? 'mine' : ''}`,
        `${startsSequence ? 'start' : ''}`,
        `${endsSequence ? 'end' : ''}`,
        `${data.type === 'tip' ? 'tip' : ''}`
      ].join(' ')}
    >
      {data.text && (
        <div className="bubble-container">
          <div className="bubble" title={friendlyTimestamp}>
            {currentUser && currentUser.isPerformer && (
            <span onClick={() => handleDeleteMessage(data._id)} aria-hidden>
              <DeleteOutlined />
            </span>
            )}
            &nbsp;
            <span className="bubble-name">{data?.senderInfo?.username || data?.senderInfo?.displayName}</span>
            :
            {' '}
            {!data.imageUrl && data.text}
            {' '}
            {data.imageUrl && (
              <a
                title="Click to view full content"
                href={data.imageUrl}
                target="_blank"
                rel="noreferrer"
              >
                <img
                  src={data.imageUrl}
                  width="180px"
                  alt=""
                />
              </a>
            )}
          </div>
        </div>
      )}
      {showTimestamp && <div className="timestamp">{friendlyTimestamp}</div>}
    </div>
  );
}
