import { loadScript } from '@paypal/paypal-js';
import { message } from 'antd';
import cookie from 'js-cookie';
import getConfig from 'next/config';
import Router from 'next/router';

import { APIRequest } from './api-request';

class PaypalService extends APIRequest {
  public async checkoutOrder(paypalClientIdKey, amount, url = 'purchase-wallet/custom-amount', params = {}, id = 'paypal-product-button-container') {
    const paypal = await loadScript({ clientId: paypalClientIdKey, debug: false, currency: 'EUR' });
    const el = document.getElementById(id);
    if (!el) return;

    el.firstChild && el.firstChild.remove();

    const { publicRuntimeConfig } = getConfig();

    const token = cookie.get('token');

    paypal.Buttons({
      createOrder: () => fetch(`${publicRuntimeConfig.NEXT_PUBLIC_API_ENDPOINT}/payment/${url}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: token
        },
        // use the "body" param to optionally pass additional order information
        // like product skus and quantities
        body: JSON.stringify({
          amount,
          paymentGateway: 'paypal',
          ...params
        })
      })

        .then((response) => response.json())

        .then((response) => response.data.id),
      onApprove: (data) => fetch(`${publicRuntimeConfig.NEXT_PUBLIC_API_ENDPOINT}/paypal/orders/capture`, {

        method: 'POST',
        body: JSON.stringify(data),
        headers: {

          'Content-Type': 'application/json',
          Authorization: token
        }

      })

        .then((response) => response.json())

        .then(() => {
          // Successful capture! For dev/demo purposes:

          // element.innerHTML = '<h3>Thank you for your payment!</h3>';

          // Or go to another URL:  window.location.href = 'thank_you.html';
          message.success('Thank you for your payment!');
          Router.push('/user/payment-history');
        })
    }).render(`#${id}`);
  }

  public checkSnapchatSubscribe(performerId: string) {
    return this.post(`/snapchat-subscriptions/check-subscribed/${performerId}`);
  }

  public checkSubscribe(performerId: string) {
    return this.post(`/subscriptions/check-subscribed/${performerId}`);
  }

  public async checkoutSubscription(paypalClientIdKey, performerId) {
    const { publicRuntimeConfig } = getConfig();

    const paypal = await loadScript({
      clientId: paypalClientIdKey, intent: 'subscription', vault: true, debug: false, currency: 'EUR'
    });
    const el = document.getElementById('paypal-subscription-button-container');
    if (!el) return;

    el.firstChild && el.firstChild.remove();

    const token = cookie.get('token');

    let transactionId;

    paypal.Buttons({
      createSubscription(data, actions) {
        return fetch(`${publicRuntimeConfig.API_ENDPOINT}/payment/subscribe/snapchat`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: token
          },
          // use the "body" param to optionally pass additional order information
          // like product skus and quantities
          body: JSON.stringify({
            performerId,
            gateway: 'paypal'
          })
        })

          .then((response) => response.json())

          .then((response) => {
            transactionId = response.data.transactionId;

            return actions.subscription.create({
              auto_renewal: true,
              custom_id: transactionId,
              application_context: {
                user_action: 'SUBSCRIBE_NOW',
                return_url: '',
                cancel_url: ''
              },
              plan_id: response.data.id // Creates the subscription

            });
          });
      },
      onApprove: (data) => fetch(`${publicRuntimeConfig.API_ENDPOINT}/paypal/subscriptions/capture`, {

        method: 'POST',
        body: JSON.stringify({ ...data, transactionId }),
        headers: {

          'Content-Type': 'application/json',
          Authorization: token
        }

      })

        .then((response) => response.json())

        .then(() => {
          // Successful capture! For dev/demo purposes:

          // element.innerHTML = '<h3>Thank you for your payment!</h3>';

          // Or go to another URL:  window.location.href = 'thank_you.html';
          message.success('Thank you for your payment!');
          window.location.reload();
        })
    }).render('#paypal-subscription-button-container');
  }

  public async checkoutSubscriptionPayPal(paypalClientIdKey, performerId, type) {
    const { publicRuntimeConfig } = getConfig();

    const paypal = await loadScript({
      clientId: paypalClientIdKey, intent: 'subscription', vault: true, debug: false, currency: 'EUR'
    });
    const el = document.getElementById('paypal-subscription-button-container');
    if (!el) return;

    el.firstChild && el.firstChild.remove();

    const token = cookie.get('token');

    let transactionId;
    paypal.Buttons({
      createSubscription(data, actions) {
        return fetch(`${publicRuntimeConfig.API_ENDPOINT}/payment/subscribe/performers`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: token
          },
          // use the "body" param to optionally pass additional order information
          // like product skus and quantities
          body: JSON.stringify({
            performerId,
            gateway: 'paypal',
            type
          })
        })

          .then((response) => response.json())

          .then((response) => {
            transactionId = response.data.transactionId;

            return actions.subscription.create({
              auto_renewal: true,
              custom_id: transactionId,
              application_context: {
                user_action: 'SUBSCRIBE_NOW',
                return_url: '',
                cancel_url: ''
              },
              plan_id: response.data.id // Creates the subscription

            });
          });
      },
      onApprove: (data) => fetch(`${publicRuntimeConfig.API_ENDPOINT}/paypal/subscriptions/capture`, {

        method: 'POST',
        body: JSON.stringify({ ...data, transactionId }),
        headers: {

          'Content-Type': 'application/json',
          Authorization: token
        }

      })

        .then((response) => response.json())

        .then(() => {
          // Successful capture! For dev/demo purposes:

          // element.innerHTML = '<h3>Thank you for your payment!</h3>';

          // Or go to another URL:  window.location.href = 'thank_you.html';
          message.success('Thank you for your payment!');
          window.location.reload();
        })
    }).render('#paypal-subscription-button-container');
  }

  public async checkoutSystemSubscriptionPayPal(paypalClientIdKey, tierId, type) {
    const { publicRuntimeConfig } = getConfig();

    const paypal = await loadScript({
      clientId: paypalClientIdKey, intent: 'subscription', vault: true, debug: false, currency: 'EUR'
    });
    const el = document.getElementById('paypal-subscription-button-container');
    if (!el) return;

    el.firstChild && el.firstChild.remove();

    const token = cookie.get('token');
    let transactionId;
    paypal.Buttons({
      createSubscription(data, actions) {
        return fetch(`${publicRuntimeConfig.API_ENDPOINT}/payment/subscribe/admin`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: token
          },
          // use the "body" param to optionally pass additional order information
          // like product skus and quantities
          body: JSON.stringify({
            tierId,
            gateway: 'paypal',
            type
          })
        })

          .then((response) => response.json())

          .then((response) => {
            transactionId = response.data.transactionId;

            return actions.subscription.create({
              auto_renewal: true,
              custom_id: transactionId,
              application_context: {
                user_action: 'SUBSCRIBE_NOW',
                return_url: '',
                cancel_url: ''
              },
              plan_id: response.data.id // Creates the subscription

            });
          });
      },
      onApprove: (data) => fetch(`${publicRuntimeConfig.API_ENDPOINT}/paypal/subscriptions/capture`, {

        method: 'POST',
        body: JSON.stringify({ ...data, transactionId }),
        headers: {

          'Content-Type': 'application/json',
          Authorization: token
        }

      })

        .then((response) => response.json())

        .then(() => {
          // Successful capture! For dev/demo purposes:

          // element.innerHTML = '<h3>Thank you for your payment!</h3>';

          // Or go to another URL:  window.location.href = 'thank_you.html';
          message.success('Thank you for your payment!');
          window.location.reload();
        })
    }).render('#paypal-subscription-button-container');
  }
}

export const paypalService = new PaypalService();
