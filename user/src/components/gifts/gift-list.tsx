import React, { useEffect, useState } from 'react';
import styles from './gift-list.module.less';
import GiftCard from './gift-card';
import { Modal, message } from 'antd';
import { giftService } from '@services/gift.service';
import { IGift, IPerformer, IUser } from 'src/interfaces';
import AddGift from './add-gift';
import { useDispatch, useSelector } from 'react-redux';
import { currentUserSelector } from '@redux/selectors';
import { transactionService } from '@services/transaction.service';
import { updateCurrentUserBalance } from '@redux/user/actions';
import Router from 'next/router';

interface IProps {
  currentPerformer: IPerformer;
}

export const GiftList = ({
  currentPerformer
}: IProps) => {

  const dispatch = useDispatch();
  const [gifts, setGifts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [visible, setVisible] = useState(false);
  const [openPopup, setOpenPopup] = useState<any>(false);
  const [submiting, setSubmiting] = useState(false);
  const [tipping, setTipping] = React.useState(false);
  const currentUser = useSelector(currentUserSelector) as IUser;
  const loggedIn: boolean = useSelector((state: any) => state.auth.loggedIn);
  const activeConversation = useSelector((state: any) => state.streamMessage.activeConversation);

  const giftList = async () => {
    try {
      setLoading(true);
      if (currentUser?.role === 'performer') {
        const resp = await giftService.search();
        setGifts(resp.data.data);
      } else {
        const resp = await giftService.userSearch(currentPerformer._id);
        setGifts(resp.data.data);
      }
    } catch (error: any) {
      const err = await Promise.resolve(error);
      message.error(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    giftList();
  }, []);

  const handleOnFinish = async (data: any) => {
    try {
      setSubmiting(true);
      const resp = await giftService.create(data);
      if (resp.data) {
        message.success('Create a successful giveaway');
        giftList();
        setVisible(false);
      }
    } catch (error: any) {
      const err = await Promise.resolve(error);
      message.error(err.message);
    } finally {
      setSubmiting(false);
    }
  }

  const sendGift = async (gift: IGift) => {
    if (!loggedIn) {
      message.error('Please login');
      Router.push('/auth/login/user');
      return;
    }

    if (!gift) {
      message.error('Error');
      return;
    }

    if (activeConversation?.data?._id) {
      try {
        setTipping(true);

        await transactionService.sendGiftToken(
          gift._id,
          activeConversation.data._id
        );

        dispatch(updateCurrentUserBalance(-gift.price));

        message.success(`You sent a ${gift.name} to ${currentPerformer.username}`);
        setOpenPopup(false);
      } catch (error: any) {
        const err = await Promise.resolve(error);
        message.error(err.message);
      } finally {
        setTipping(false);
      }
    } else {
      message.error('You have not joined this conversation.');
    }
  };

  const handleDelete = async (giftId: string) => {
    try {
      setLoading(true);
      const resp = await giftService.delete(giftId);
      if (resp.data) {
        message.success('Deleted successfully');
        giftList();
      }
    } catch (error: any) {
      const err = await Promise.resolve(error);
      message.error(err.message);
    } finally {
      setLoading(false);
    }
  }

  const handleOnCancel = async (giftId: string) => {
    if (!giftId) {
      setVisible(false)
      return;
    }

    try {
      setLoading(true);
      await giftService.deleteByIdInArchive(giftId);
      setVisible(false)
    } catch (error: any) {
      const err = await Promise.resolve(error);
      message.error(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className={styles['gift-container']}>
      {currentUser?.role === 'performer' && (
        <AddGift
          handleOnFinish={handleOnFinish}
          submiting={submiting}
          openModal={() => setVisible(true)}
          handleCloseModal={(giftImageId: string) => {
            handleOnCancel(giftImageId)
          }}
          visible={visible}
        />
      )}

      {!loading && gifts?.length >= 1 ? gifts?.map((gift: IGift) =>
        <GiftCard
          gift={gift}
          currentUser={currentUser}
          loading={tipping}
          sendGift={() => sendGift(gift)}
          handleDelete={(giftId: string) => {
            if (!window.confirm('Are you sure to delete this gift?')) {
              return;
            }

            handleDelete(giftId);
          }}
          setOpenPopup={(value) => setOpenPopup(value)}
          openPopup={openPopup}
          tipping={tipping}
          key={gift._id}
        />)
      : (
        <div className='center'>No gifts found</div>
        )
      }
      <Modal
        centered
        title=""
        visible={openPopup}
        onCancel={() => setOpenPopup(false)}
        onOk={() => sendGift(openPopup)}
        style={{ textAlign: 'center' }}
      >
        <div className='center'>
          <strong>Do you want to send a {openPopup.name}?</strong>
        </div>
      </Modal>
    </div>
  );
}

export default GiftList;