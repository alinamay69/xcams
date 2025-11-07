import { formatDate } from '@lib/date';
import { paymentService } from '@services/payment.service';
import { paypalService } from '@services/paypal.service';
import { settingService } from '@services/setting.service';
import { subscriptionService } from '@services/subscription.service';
import {
  Button, Card, Col, message, Modal, Row,
  Space
} from 'antd';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import { connect, useSelector } from 'react-redux';
import { ISubscription } from 'src/interfaces';

import s from './index.module.less';

const PageTitle = dynamic(() => import('@components/common/page-title'));
const PageHeader = dynamic(() => import('@components/common/layout/page-header'));

interface IProps {
  settings: any;
  loggedIn: boolean;
}

function ModelSubscriptionPage({
  settings,
  loggedIn
}: IProps) {
  const paypalRestClientId = useSelector((state: any) => state.settings.paypalRestClientId);

  const [visiblePP, setVisiblePaypal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [subscriptionExisted, setSubscription] = useState(null);

  const router = useRouter();

  const subscribePerformer = async (data) => {
    try {
      if (!loggedIn) {
        router.push('/auth/login/user');
        return;
      }

      // const check = await paypalService.checkSubscribe(performer._id);
      // if (check.data) {
      //   message.success('Subscribed');
      //   return;
      // }

      setSubmitting(true);
      setVisiblePaypal(true);

      if (data.paymentGateway === 'paypal') {
        if (paypalRestClientId) paypalService.checkoutSystemSubscriptionPayPal(paypalRestClientId, data.tierId, data.subscriptionType);
        return;
      }
      // // Test with CCBILL (remove when done function)
      // const resp = await (
      //   await paymentService.subscribe({ type: data.subscriptionType, performerId: performer._id, paymentGateway: data.paymentGateway })
      // ).data;
      // message.info('Redirecting to payment gateway, do not reload page at this time', 30);
      // if (isUrl(resp.paymentUrl)) window.location.href = resp.paymentUrl;
    } catch (e) {
      const err = await e;
      message.error(err?.message || 'error occured, please try again later');
    } finally {
      setSubmitting(false);
    }
  };

  const getActiveSubscription = async () => {
    try {
      const resp = await subscriptionService.findActiveSubscription();
      setSubscription(resp.data);
    } catch {
      message.error('Error');
    }
  };

  const cancelSubscription = async (subscription: ISubscription) => {
    if (subscription.subscriptionType === 'system' && !window.confirm(`You are trying to cancel a subscription created by the site admin. Cancelling this will block access to ${subscription?.performerInfo?.name || subscription?.performerInfo?.username || 'the model'}'s content immediately. Do you wish to continue?`)) {
      return;
    }
    if (subscription.subscriptionType !== 'system' && !window.confirm(`Are you sure want to cancel this subscription? You can still enjoy the subscription benefits until ${formatDate(subscription?.expiredAt, 'll')}`)) {
      return;
    }
    try {
      await paymentService.cancelSystemSubscription(subscription._id);
      message.success('This subscription have been suspended');
      getActiveSubscription();
    } catch (e) {
      const err = await e;
      message.error(err?.message || 'Error occured, please try again later');
    }
  };

  useEffect(() => {
    getActiveSubscription();
  }, []);

  return (
    <div className="main-container">
      <PageTitle title="System subscription" />
      <PageHeader
        title="System subscription"
      />
      <div className={s['model-subscription-page']}>
        {subscriptionExisted && (
        <div style={{ margin: '10px' }}>
          <p>
            <strong>Your subscription:</strong>
            {' '}
            {subscriptionExisted.meta.name}
          </p>
          <p>
            <strong>Commission:</strong>
            {' '}
            {subscriptionExisted.meta.commission}
          </p>
          <p>
            <strong>Created At:</strong>
            {' '}
            {formatDate(subscriptionExisted.createdAt, 'LLL')}
          </p>
          <p>
            <strong>Expired At:</strong>
            {' '}
            {formatDate(subscriptionExisted.expiredAt, 'LLL')}
          </p>
          <Button danger onClick={() => cancelSubscription(subscriptionExisted)}>
            Cancel subscription
          </Button>
        </div>
        )}
        <Row gutter={6}>
          {settings?.tierSubscriptions.map((t) => (
            <Col span={6}>
              <Card title={t.name} bordered>
                <div style={{ textAlign: 'center' }}>
                  <img src={t.icon} alt="" width={100} height={100} />
                  <div style={{ fontWeight: 'bold', marginBottom: '50px', marginTop: '20px' }}>
                    You will get
                    {' '}
                    {t.commission}
                    % commisson
                  </div>
                  <Space direction="vertical">
                    <Button disabled={subscriptionExisted} type="primary" loading={submitting} onClick={() => subscribePerformer({ tierId: t.id, subscriptionType: 'monthly', paymentGateway: 'paypal' })}>
                      Monthly subscription with $
                      {t.monthlyPrice}
                    </Button>
                    <Button disabled={subscriptionExisted} type="primary" loading={submitting} onClick={() => subscribePerformer({ tierId: t.id, subscriptionType: 'yearly', paymentGateway: 'paypal' })}>
                      Yearly subscription with $
                      {t.yearlyPrice}
                    </Button>
                  </Space>
                </div>
              </Card>
            </Col>
          ))}
        </Row>
        <Modal
          visible={visiblePP}
          footer={false}
          onCancel={() => setVisiblePaypal(false)}
          title="System Subscription"
        >
          <div
            style={{
              textAlign: 'center', fontSize: '18px', fontWeight: 'bold', margin: '25px'
            }}
          >
            Subscribe system with
            <img src="/paypal-logo.png" alt="" width={150} height={50} />
          </div>
          <div id="paypal-subscription-button-container" />
        </Modal>
      </div>
    </div>
  );
}

const mapStates = (state) => ({
  loggedIn: state.auth.loggedIn
});

ModelSubscriptionPage.getInitialProps = async () => {
  try {
    const [settings] = await Promise.all([
      settingService.valueByKeys(['tierSubscriptions', 'enableTierSubscription'])
    ]);

    return {
      settings: settings.data
    };
  } catch (e) {
    return {
      settings: null
    };
  }
};

export default connect(mapStates)(ModelSubscriptionPage);
