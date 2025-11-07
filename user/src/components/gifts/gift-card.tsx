import { Button, Image, Modal, message } from 'antd';
import styles from './gift-card.module.less';
import React, { useState } from 'react';
import { IGift, IPerformer, IUser } from 'src/interfaces';

interface IProps {
  gift: IGift
  currentUser: IPerformer | IUser;
  loading: boolean;
  handleDelete: Function;
  sendGift: Function;
  setOpenPopup: Function;
  openPopup: boolean;
  tipping: boolean;
}

const GiftCard = ({
  gift,
  currentUser,
  loading,
  handleDelete,
  sendGift,
  setOpenPopup,
  openPopup,
  tipping
}: IProps) => {

  return (
    <>
      <div className={styles['gift-card']}>
        <div>
          <img
            width={50}
            height={50}
            alt="gift-thumbnail"
            src={gift.giftImageUrl}
          />
        </div>
        <div className={styles['gift-infomation']}>
          <div className={styles['gift-name']}>{gift?.name}</div>
          <div className={styles['gift-price']}><span className={styles['currency-symbol']}>$</span>{' '}{gift?.price}</div>
        </div>
        {currentUser?.role === 'performer' ? (
          <Button
            size='small'
            type="primary"
            loading={loading}
            disabled={loading}
            className={styles.btn}
            onClick={() => handleDelete(gift._id)}
          >
            Delete
          </Button>
        ) : (
          <Button
            size='small'
            type="primary"
            loading={tipping}
            disabled={tipping}
            className={styles.btn}
            onClick={() => {
              if (currentUser?.balance < gift.price) {
                message.error('Your tokens do not enough, please buy more.');
                return;
              }
              setOpenPopup(gift);
            } }
          >
            Send
          </Button>
        )}
      </div>
    </>
  );
}

export default GiftCard;