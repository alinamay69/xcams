/* eslint-disable react/prop-types */

import { TickIcon } from '@components/common/base/icons';
import { Modal } from 'antd';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import { IPerformer } from 'src/interfaces';

import style from './FooterLeft.module.less';

export default function FooterLeft(props) {
  const [showMore, setShowMore] = useState(false);
  const router = useRouter();
  const [showPar, setShowPar] = useState(false);

  // eslint-disable-next-line react/prop-types
  const {
    username, description, avatar, displayName, per, participants
  } = props;

  const renderReadmore = (text) => {
    if (!text) return null;
    // const combinedText = `${text} ${tas?.map((tag) => `${tag}`).join(' ')}`;
    const combinedText = `${text}`;

    if (showMore) {
      return (
        <p>
          {combinedText}
          <span className={style['read-more']} aria-hidden onClick={() => setShowMore(!showMore)}>see less</span>
        </p>
      );
    }

    if (combinedText?.length <= 50) {
      return <p>{combinedText}</p>;
    }

    return (
      <p>
        {combinedText?.substring(0, 50)}
        <span className={style['read-more']} aria-hidden onClick={() => setShowMore(!showMore)}>see more</span>
      </p>
    );
  };

  useEffect(() => {
    setShowMore(false);
  }, [router.asPath]);

  return (
    <>

      <div className="footer-container">
        <div className="footer-item">
          <div className={style['performer-info']}>
            {per._id && (
              <Link href={`/profile/${per?.username}`}>
                <a>
                  <img alt="Avatar" src={avatar || '/no-avatar.png'} />
                  {' '}
                  <span style={{ fontSize: '20px', fontWeight: 'bold' }}>{displayName}</span>
                </a>
              </Link>
            )}
          </div>
          <div className="text">
            <h3 style={{ color: 'white' }}>
              {username}
            </h3>

            <p>
              {renderReadmore(description) || ''}
            </p>
          </div>
        </div>
      </div>
      <Modal
        centered
        visible={showPar}
        onOk={() => setShowPar(false)}
        onCancel={() => setShowPar(false)}
        width={500}
        className={style['modal-par']}
        footer={false}
        title="Collaborators"
      >
        {participants && participants.length > 0 ? (
          participants.map((pers: IPerformer) => (
            <Link
              key={pers._id}
              href={{
                pathname: '/profile/[username]',
                query: { username: pers?.username || pers?._id }
              }}
              as={`/profile/${pers?.username || pers?._id}`}
            >
              <a>
                <div key={pers._id} className={style['participant-card']}>
                  <img
                    alt="per_atv"
                    src={pers?.avatar || '/no-avatar.png'}
                  />
                  <div className={style['participant-info']}>
                    <h4>
                      {pers?.name || 'N/A'}
                      {' '}
                      {pers?.verified && <TickIcon />}
                    </h4>
                    <h5>
                      @
                      {pers?.username || 'n/a'}
                    </h5>
                  </div>
                </div>
              </a>
            </Link>
          ))
        ) : (
          <p>No profile was found.</p>
        )}
      </Modal>
    </>
  );
}
