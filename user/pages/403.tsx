import { HomeOutlined, QuestionCircleOutlined } from '@ant-design/icons';
import PageTitle from '@components/common/page-title';
import { FormatTranslation } from '@components/translation/FormatTranslation';
import { Button, Result } from 'antd';
import Router from 'next/router';
import useTranslation from 'next-translate/useTranslation';

interface P {
  title?: string;
}

function ErrorForbidden({ title = 'Forbidden Access' }: P) {
  const { t } = useTranslation();
  return (
    <div className="main-container">
      <PageTitle title={title} />
      <Result
        status="403"
        title={title}
        subTitle={`${t('common:errNotAccessThisPage')}.`}
        extra={[
          <Button className="secondary" key="console" onClick={() => Router.push('/')}>
            <HomeOutlined />
            <FormatTranslation id="common:BACKHOME" />
          </Button>,
          <Button key="contact" className="primary" onClick={() => Router.push('/contact-us')}>
            <QuestionCircleOutlined />
            <FormatTranslation id="common:CONTACTUS" />
          </Button>
        ]}
      />
    </div>
  );
}

export default ErrorForbidden;
