import { getResponseError, redirect404 } from '@lib/utils';
import { message } from 'antd';
import { Moment } from 'moment';
import dynamic from 'next/dynamic';
import nextCookie from 'next-cookies';
import useTranslation from 'next-translate/useTranslation';
import { useState } from 'react';
import { PayoutRequestInterface } from 'src/interfaces';
import { payoutRequestService } from 'src/services';

import style from '../index.module.less';

const PageTitle = dynamic(() => import('@components/common/page-title'));
const PageHeader = dynamic(() => import('@components/common/layout/page-header'));
const PayoutRequestForm = dynamic(() => import('@components/payout-request/form'), { ssr: false });

interface IProps {
  payout: PayoutRequestInterface;
}

function PayoutRequestCreatePage({
  payout
}: IProps) {
  const [submitting, setSubmitting] = useState(false);
  const { t } = useTranslation();

  const submit = async (data: {
    date: Moment[];
    paymentAccountType: string;
    requestNote: string;
  }) => {
    if (!data.date[0] || !data.date[1]) return;

    try {
      setSubmitting(true);
      const body = {
        paymentAccountType: data.paymentAccountType,
        requestNote: data.requestNote,
        sourceType: 'performer',
        fromDate: data.date[0],
        toDate: data.date[1]
      };
      await payoutRequestService.update(payout._id, body);
      message.success(`${t('common:success')}!`);
    } catch (e) {
      const error = await Promise.resolve(e);
      message.error(getResponseError(error));
    } finally {
      setSubmitting(false);
    }
  };
  return (
    <div className={style['payout-request-page']}>
      <PageTitle title={t('common:payoutRequest')} />
      <PageHeader title={t('common:updatePayoutRequest')} />
      <PayoutRequestForm
        payout={payout}
        submit={submit.bind(this)}
        submitting={submitting}
      />
    </div>
  );
}

PayoutRequestCreatePage.authenticate = true;
PayoutRequestCreatePage.layout = 'primary';
PayoutRequestCreatePage.getInitialProps = async (ctx) => {
  try {
    const {
      query: { data, id }
    } = ctx;
    if (typeof window !== 'undefined' && data) {
      return {
        payout: JSON.parse(data)
      };
    }

    const { token } = nextCookie(ctx);
    const resp = await payoutRequestService.detail(id, {
      Authorization: token
    });
    return {
      payout: resp.data
    };
  } catch {
    return redirect404(ctx);
  }
};

export default PayoutRequestCreatePage;
