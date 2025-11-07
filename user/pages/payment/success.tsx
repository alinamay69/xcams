import { HomeOutlined, QuestionCircleOutlined } from '@ant-design/icons';
import PageTitle from '@components/common/page-title';
import { Button, Result } from 'antd';
import Router from 'next/router';
import useTranslation from 'next-translate/useTranslation';

function PaymentSuccess() {
  const { t } = useTranslation();
  return (
    <div className="main-container">
      <PageTitle title={t('common:successPayment')} />
      <Result
        status="success"
        title={t('common:successPayment')}
        subTitle={`${t('common:successSubTitlePayment')}.`}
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

export default PaymentSuccess;
