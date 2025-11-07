import {
  CalendarOutlined,
  EyeOutlined,
  FlagOutlined,
  // EyeOutlined,
  HeartFilled,
  HeartOutlined,
  MailOutlined,
  PullRequestOutlined
} from '@ant-design/icons';
import { GiftIcon } from '@components/common/base/icons';
import { formatMessage, FormatTranslation } from '@components/translation/FormatTranslation';
import { currentUserSelector } from '@redux/selectors';
import { paypalService } from '@services/paypal.service';
import {
  Button, Col, message,
  Modal,
  Row,
  Tooltip
} from 'antd';
import Router from 'next/router';
import React, { useState } from 'react';
import { useSelector } from 'react-redux';
import { IPerformer, IUIConfig, IUser } from 'src/interfaces';
import { defaultColor, isUrl } from 'src/lib';
import { checkUserLogin, getResponseError } from 'src/lib/utils';
import { favouriteService, paymentService, streamService } from 'src/services';

import style from './header.module.less';

interface P {
  performer: IPerformer;
  handleReport?: Function;
}

export function StreamingHeader({ performer, handleReport = () => { } }: P) {
  const { _id, username } = performer;
  const user = useSelector((state) => currentUserSelector(state)) as IUser;
  const ui = useSelector((state: any) => state.ui) as IUIConfig;
  const loggedIn: boolean = useSelector((state: any) => state.auth.loggedIn);
  const [isFavorite, setIsFavorite] = React.useState(
    performer.isFavorite || false
  );
  const [submiting, setSubmitting] = useState(false);
  const [visiblePP, setVisiblePP] = useState(false);
  // const [visibleSubscribeModel, setVisibleSubscribeModel] = useState(false);
  // const [visiblePaypal, setVisiblePaypal] = useState(false);

  const paypalRestClientId = useSelector((state: any) => state.settings.paypalRestClientId);

  const handleError = async (e) => {
    const error = await Promise.resolve(e);
    message.error(getResponseError(error));
  };
  const peekIn = async () => {
    if (!checkUserLogin(loggedIn, user)) {
      message.error(`Please login to peek in ${username} private chat!`);
      return;
    }

    try {
      const resp = await streamService.peekIn(performer._id);
      Router.push(`/stream/peek-in/${resp.data._id}`);
    } catch (e) {
      const error = await Promise.resolve(e);
      message.error(getResponseError(error));
    }
  };
  const onLike = async () => {
    if (!checkUserLogin(loggedIn, user)) {
      message.error(`${formatMessage('errLoginAddFavorite')}!`);
      return;
    }

    try {
      await favouriteService.favorite(_id, isFavorite);
      setIsFavorite(!isFavorite);
    } catch (e) {
      handleError(e);
    }
  };

  const sendGift = () => {
    if (!checkUserLogin(loggedIn, user)) {
      message.error(`${formatMessage('errLoginSendGift')} ${username}!`);
    }
  };

  const notify = () => {
    if (!checkUserLogin(loggedIn, user)) {
      message.error(`${formatMessage('errLoginToNotify')} ${username}!`);
    }
  };

  const sendMessage = () => {
    if (!checkUserLogin(loggedIn, user)) {
      Router.push('/auth/login/user');
      return;
    }

    Router.push({
      pathname: '/messages',
      query: {
        toSource: 'performer',
        toId: _id || ''
      }
    });
  };

  const onViewPerformerEventsListing = () => {
    if (!checkUserLogin(loggedIn, user)) {
      Router.push('/auth/login/user');
      return;
    }

    Router.push({
      pathname: '/events-listing',
      query: {
        username: performer.username
      }
    });
  };

  const requestCustomVideo = () => {
    if (!checkUserLogin(loggedIn, user)) {
      Router.push('/auth/login/user');
      return;
    }
    Router.push({
      pathname: '/custom-video-request',
      query: {
        performerId: performer._id
      }
    });
  };

  const subscribeSnapchat = async (paymentGateway) => {
    try {
      if (!loggedIn) {
        Router.push('/auth/login/user');
        return;
      }

      const check = await paypalService.checkSnapchatSubscribe(performer._id);
      if (check.data) {
        message.success('Subscribed');
        return;
      }

      setSubmitting(true);

      if (paymentGateway === 'paypal') {
        setVisiblePP(true);
        if (paypalRestClientId) paypalService.checkoutSubscription(paypalRestClientId, performer._id);
        return;
      }

      const resp = await (
        await paymentService.subscribeSnapchat({ type: 'monthly', performerId: performer._id, gateway: paymentGateway })
      ).data;
      message.info('Redirecting to payment gateway, do not reload page at this time', 30);
      if (isUrl(resp.paymentUrl)) window.location.href = resp.paymentUrl;
    } catch (e) {
      const err = await e;
      message.error(err?.message || 'error occured, please try again later');
    } finally {
      setSubmitting(false);
    }
  };

  // const subscribePerformer = async (data) => {
  //   try {
  //     if (!loggedIn) {
  //       Router.push('/auth/login/user');
  //       return;
  //     }

  //     const check = await paypalService.checkSubscribe(performer._id);
  //     if (check.data) {
  //       message.success('Subscribed');
  //       return;
  //     }

  //     setSubmitting(true);
  //     setVisibleSubscribeModel(false);
  //     setVisiblePaypal(true);

  //     if (data.paymentGateway === 'paypal') {
  //       if (paypalRestClientId) paypalService.checkoutSubscriptionPayPal(paypalRestClientId, performer._id, data.subscriptionType);
  //       return;
  //     }
  //     // // Test with CCBILL (remove when done function)
  //     // const resp = await (
  //     //   await paymentService.subscribe({ type: data.subscriptionType, performerId: performer._id, paymentGateway: data.paymentGateway })
  //     // ).data;
  //     // message.info('Redirecting to payment gateway, do not reload page at this time', 30);
  //     // if (isUrl(resp.paymentUrl)) window.location.href = resp.paymentUrl;
  //   } catch (e) {
  //     const err = await e;
  //     message.error(err?.message || 'error occured, please try again later');
  //   } finally {
  //     setSubmitting(false);
  //   }
  // };

  return (
    <Row className={style['stream-header']}>
      <Col sm={12} xs={24} className={style['stream-header-left']}>
        <div className={style['left-content']}>
          <img
            src={performer.avatar || ui?.placeholderAvatarUrl || '/user.png'}
            alt=""
            className={style['stream-avatar']}
          />
          {' '}
          <div className={style['stream-title']}>
            <span>{performer.username}</span>
            {performer.streamingTitle && (
              <span>{performer.streamingTitle}</span>
            )}
          </div>
        </div>
        {/* <span>Report abuse</span> */}
      </Col>
      <Col sm={12} xs={24} className={style['stream-header-right']}>
        <div className={style['button-block']}>
          {performer.streamingStatus === 'private' && performer.enablePeekIn && (
            <Button
              type="primary"
              icon={<EyeOutlined />}
              onClick={peekIn}
            >
              Peek Ins
            </Button>
          )}
          {!user?.isPerformer && (
            <Tooltip title="Report">
              <Button type="primary" onClick={() => handleReport()}>
                <FlagOutlined />
                {' '}
                Report
              </Button>
            </Tooltip>
          )}
          <Button
            disabled={submiting}
            style={{ textTransform: 'uppercase' }}
            className="primary"
            onClick={() => subscribeSnapchat('ccbill')}
            // hidden={!performer.snapchatSubscriptionStatus}
            hidden
          >
            Subscription snapchat
          </Button>
          {/* <Button
            disabled={submiting}
            style={{ textTransform: 'uppercase' }}
            className="primary"
            type="primary"
            onClick={() => setVisibleSubscribeModel(true)}
            hidden={!(performer.monthlyPrice || performer.yearlyPrice || performer.platinumMonthlyPrice || performer.platinumYearlyPrice || performer.diamondMonthlyPrice || performer.diamondYearlyPrice) || performer.isSubscribed}
          >
            Subscribe
            {' '}
            {performer.username}
          </Button> */}
          <Button
            disabled={submiting}
            style={{ textTransform: 'uppercase' }}
            className="primary"
            type="primary"
            onClick={() => subscribeSnapchat('paypal')}
            hidden={!performer.snapchatSubscriptionStatus || performer.isSnapchatSubscribed}
          >
            Snapchat Subscription
          </Button>
          <Button
            type="primary"
            icon={<PullRequestOutlined />}
            onClick={() => requestCustomVideo()}
          >
            Request custom video
          </Button>
          <Button
            type="primary"
            hidden
            icon={<GiftIcon />}
            onClick={() => sendGift()}
          >
            <FormatTranslation id="common:sendGift" />
          </Button>
          <Button
            type="default"
            hidden
            icon={<HeartOutlined />}
            onClick={() => notify()}
          >
            <FormatTranslation id="common:notifyMe" />
          </Button>
          <Button
            type="primary"
            icon={<CalendarOutlined />}
            onClick={() => onViewPerformerEventsListing()}
          >
            <span>Events Listing</span>
          </Button>
          <Button
            type="primary"
            icon={<MailOutlined />}
            onClick={() => sendMessage()}
          >
            {' '}
            <FormatTranslation id="common:sendMessage" />
          </Button>
          <Button
            type="default"
            onClick={() => onLike()}
            icon={
              isFavorite ? (
                <HeartFilled style={{ color: defaultColor.primaryColor }} />
              ) : (
                <HeartOutlined
                  style={{ color: defaultColor.primaryColor }}
                />
              )
            }
          >
            {isFavorite ? formatMessage('unlike') : formatMessage('like')}
          </Button>
        </div>
      </Col>
      <Modal
        visible={visiblePP}
        footer={false}
        onCancel={() => setVisiblePP(false)}
        title="Snapchat Subscription"
      >
        Subscription snapchat with
        {' '}
        $
        {(performer?.monthlySnapchatSubscription || 0).toFixed(2)}
        {' '}
        (Paypal)
        <div id="paypal-subscription-button-container" />
      </Modal>
      {/* <Modal
        visible={visibleSubscribeModel}
        footer={false}
        onCancel={() => setVisibleSubscribeModel(false)}
        width={560}
      >
        <div
          style={{
            textAlign: 'center', fontSize: '18px', fontWeight: 'bold', margin: '25px'
          }}
        >
          Subscribe
          {' '}
          {performer.username}
          {' '}
          with
          {' '}
          <img src="/paypal-logo.png" alt="" width={150} height={50} />
        </div>
        <div className={style['subscribe-btn']}>
          <Button
            className="gold-btn"
            size="large"
            type="primary"
            disabled={user?.isPerformer}
            hidden={!performer.monthlyPrice}
            onClick={() => subscribePerformer({ subscriptionType: 'monthly', paymentGateway: 'paypal' })}
          >
            {`Gold Monthly Subscription | $${performer.monthlyPrice.toFixed(2)}`}
          </Button>
          <Button
            className="gold-btn"
            size="large"
            type="primary"
            disabled={user?.isPerformer}
            hidden={!performer.yearlyPrice}
            onClick={() => subscribePerformer({ subscriptionType: 'yearly', paymentGateway: 'paypal' })}
          >
            {`Gold Yearly Subscription | $${performer.yearlyPrice.toFixed(2)}`}
          </Button>
          <Button
            className="platinum-btn"
            size="large"
            type="primary"
            disabled={user?.isPerformer}
            hidden={!performer.platinumMonthlyPrice}
            onClick={() => subscribePerformer({ subscriptionType: 'platinum_monthly', paymentGateway: 'paypal' })}
          >
            {`Platinum Monthly Subscription | $${performer.platinumMonthlyPrice.toFixed(2)}`}
          </Button>
          <Button
            className="platinum-btn"
            size="large"
            type="primary"
            disabled={user?.isPerformer}
            hidden={!performer.platinumYearlyPrice}
            onClick={() => subscribePerformer({ subscriptionType: 'platinum_yearly', paymentGateway: 'paypal' })}
          >
            {`Platinum Yearly Subscription | $${performer.platinumYearlyPrice.toFixed(2)}`}
          </Button>
          <Button
            className="diamond-btn"
            size="large"
            type="primary"
            disabled={user?.isPerformer}
            hidden={!performer.diamondMonthlyPrice}
            onClick={() => subscribePerformer({ subscriptionType: 'diamond_monthly', paymentGateway: 'paypal' })}
          >
            {`Diamond Monthly Subscription | $${performer.diamondMonthlyPrice.toFixed(2)}`}
          </Button>
          <Button
            className="diamond-btn"
            size="large"
            type="primary"
            disabled={user?.isPerformer}
            hidden={!performer.diamondYearlyPrice}
            onClick={() => subscribePerformer({ subscriptionType: 'diamond_yearly', paymentGateway: 'paypal' })}
          >
            {`Diamond Yearly Subscription | $${performer.diamondYearlyPrice.toFixed(2)}`}
          </Button>
        </div>
      </Modal> */}
      {/* <Modal
        visible={visiblePaypal}
        footer={false}
        onCancel={() => setVisiblePaypal(false)}
        title="Checkout with Paypal"
      >
        <div id="paypal-subscription-button-container" />
      </Modal> */}
    </Row>
  );
}

export default StreamingHeader;
