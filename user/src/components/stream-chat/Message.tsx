import { CrownTwoTone, MoreOutlined } from '@ant-design/icons';
import { formatMessage, FormatTranslation } from '@components/translation/FormatTranslation';
import UserRank from '@components/user/user-rank';
import { Dropdown, Menu } from 'antd';
import classNames from 'classnames';
import moment from 'moment';
import React from 'react';

import style from './Message.module.less';

export default function Message(dataProps: any) {
  const {
    data,
    // isMine,
    // startsSequence,
    // endsSequence,
    showTimestamp,
    isOwner,
    canDelete,
    onDelete
    // data: { type }
  } = dataProps;

  const chatBoxMessageClassName = (req) => {
    const {
      isMine,
      startsSequence,
      endsSequence,
      data: { type }
    } = req;
    return classNames(
      style.message,
      { mine: isMine && type !== 'tip' ? 'mine' : '' },
      { tip: type === 'tip' ? 'tip' : '' },
      { start: !!startsSequence },
      { end: !!endsSequence }
    );
  };

  const friendlyTimestamp = moment(data.createdAt).format('LLLL');
  // const randomColor = Math.floor(Math.random() * 16777215).toString(16);
  const menu = (
    <Menu>
      <Menu.Item onClick={onDelete}>
        <a><FormatTranslation id="common:delete" /></a>
      </Menu.Item>
    </Menu>
  );

  if (data.type === 'notification') {
    return <div dangerouslySetInnerHTML={{ __html: data.text }} />;
  }

  return (
    <div
      className={chatBoxMessageClassName(dataProps)}
    // className={[
    //   'message',
    //   `${isMine && data.type !== 'tip' ? 'mine' : ''}`,
    //   `${data.type === 'tip' ? 'tip' : ''}`,
    //   `${startsSequence ? 'start' : ''}`,
    //   `${endsSequence ? 'end' : ''}`
    // ].join(' ')}
    >
      {data.text && !data.isSystem && (
        <div className="bubble-container">
          <div className="bubble" title={friendlyTimestamp}>

            {data.senderInfo && (
              <span className="u-name">
                {isOwner ? (
                  <span style={{ fontSize: 13, fontWeight: 'bold' }}>
                    <CrownTwoTone twoToneColor="#eb2f96" />
                    {' '}
                    {data.senderInfo.username}
                  </span>
                ) : (
                  <UserRank rank={data.senderRank} username={data?.senderInfo?.displayName || data.senderInfo.username || 'N/A'} />
                )}
                {/* {data?.senderInfo?.displayName || data.senderInfo.username || 'N/A'} */}
                {data.type !== 'tip' ? ': ' : ' '}
              </span>
            )}
            {!data.imageUrl && data.text}
            {' '}
            {data.imageUrl && (
              <a
                title={formatMessage('clickToViewFullContent')}
                href={
                  data.imageUrl.indexOf('http') === -1 ? '#' : data.imageUrl
                }
                target="_blank"
                rel="noreferrer"
                aria-hidden
              >
                <img src={data.imageUrl} width="180px" alt="" />
              </a>
            )}

          </div>
          {canDelete && (
            <Dropdown overlay={menu} placement="topRight">
              <span className="icon-more">
                <MoreOutlined style={{ fontSize: '20px' }} />
                {' '}
              </span>
            </Dropdown>
          )}
        </div>
      )}
      {data.text && data.isSystem && (
        <p style={{ textAlign: 'center', fontSize: '14px' }}>{data.text}</p>
      )}
      {showTimestamp && !data.isSystem && (
        <div className="timestamp">{friendlyTimestamp}</div>
      )}
    </div>
  );
}
