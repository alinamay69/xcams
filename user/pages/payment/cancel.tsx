import { HomeOutlined, QuestionCircleOutlined } from '@ant-design/icons';
import PageTitle from '@components/common/page-title';
import { Button, Result } from 'antd';
import Router from 'next/router';
import useTranslation from 'next-translate/useTranslation';

function PaymentCancel() {
  const { t } = useTranslation();
  return (
    <div className="main-container">
      <PageTitle title={t('common:paymentFail')} />
      <Result
        status="error"
        title={t('common:paymentFail')}
        subTitle={`${t('common:errSubTitlePayment')}.`}
        extra={[
          <Button className="secondary" key="console" onClick={() => Router.push('/')}>
            <HomeOutlined />
            {t('common:BACKHOME')}
          </Button>,
          <Button key="contact" className="primary" onClick={() => Router.push('/contact-us')}>
            <QuestionCircleOutlined />
            {t('common: CONTACTUS')}
          </Button>
        ]}
      />
    </div>
  );
}

export default PaymentCancel;
