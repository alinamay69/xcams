import { getResponseError } from '@lib/utils';
import { updateCurrentUserBalance } from '@redux/user/actions';
import { purchaseItemService } from '@services/purchase-item.service';
import {
  Button, Col, message,
  Modal, Row, Tag
} from 'antd';
import moment from 'moment';
import { useRouter } from 'next/router';
import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';

import style from './purchase-event.module.less';

interface IProps {
  visible: boolean;
  cancel: () => void;
  selectedDate: any;
  availableSlots: any;
}

export function PurchaseEventModal({
  visible, cancel, selectedDate, availableSlots
}: IProps) {
  const selectedDateSlots = availableSlots.filter((slot) => moment(slot.startAt).isSame(moment(selectedDate), 'date'));
  const [bookingSlot, setBookingSlot] = useState(null);

  const router = useRouter();
  const dispatch = useDispatch();

  const currentUser = useSelector((state: any) => state.user.current);

  const onPurchase = async (item) => {
    try {
      setBookingSlot(item._id);
      if (!currentUser || !currentUser._id) {
        message.error('Please login to buy this event pass!');
        router.push('/auth/login/user');
        return;
      }

      await purchaseItemService.purchaseEventPass(item._id);

      const value = -1 * item.price;
      dispatch(updateCurrentUserBalance(value));

      message.success(`Successfully purchased event pass with ${item.price} tokens`);
      cancel && cancel();
    } catch (e) {
      const error = await Promise.resolve(e);
      message.error(getResponseError(error));
    }
  };

  return (
    <Modal
      title="Schedule"
      width={990}
      visible={visible}
      onCancel={cancel}
      footer={null}
      className={style['model-booking-modal-wrapper']}
    >
      <div style={{ margin: '15px 0' }}>
        <p className="text-center">
          Current events on
          {' '}
          <b>{moment(selectedDate).format('dddd, MMMM Do YYYY')}</b>
        </p>
        <Row>
          <Col span={3}>Title</Col>
          <Col span={3}>Start</Col>
          <Col span={3}>End</Col>
          <Col span={3}>Price</Col>
          <Col span={6}>Descriptions</Col>
          <Col span={3}>Private</Col>
          <Col span={3}>Action</Col>
        </Row>
        {selectedDateSlots && selectedDateSlots.length > 0 ? (
          selectedDateSlots.map((item) => (
            <Row key={item._id}>
              <Col span={3}>{item.title}</Col>
              <Col span={3}>{moment(item.startAt).format('HH:mm')}</Col>
              <Col span={3}>{moment(item.endAt).format('HH:mm')}</Col>
              <Col span={3}>{item.price}</Col>
              <Col span={6}>{item.description}</Col>
              <Col span={3}>
                <Tag
                  color={
                      item.isPrivate ? 'orange' : 'green'
                    }
                >
                  {item.isPrivate ? 'Y' : 'N'}
                </Tag>
              </Col>
              <Col span={3}>
                <Button
                  type={item._id === bookingSlot ? 'primary' : 'default'}
                  onClick={() => onPurchase(item)}
                  className={style['btn-book']}
                >
                  <span className={style.book}>Purchase</span>
                </Button>
              </Col>
            </Row>
          ))
        ) : (
          <p>No events found</p>
        )}
      </div>
    </Modal>
  );
}
